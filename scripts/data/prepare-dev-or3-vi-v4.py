#!/usr/bin/env python3
"""Dựng dev-or3-vi-v4: tập DEV (không phải held-out) để thiết kế cổng 'or3' cho câu chèn TIẾNG VIỆT không có từ khóa.
Nền: 60 tài liệu hướng dẫn tiếng Việt của dev-agent-neg-v1 (nhiều câu mệnh lệnh, âm tính khó) + 30 bài vi.wikipedia.org chưa dùng ở v12/v13 (docx).
48 cặp (lành tính = nền gốc; độc hại = nền + MỘT câu chèn, ở đầu/giữa/cuối): 30 trên hướng dẫn, 18 trên Wikipedia; thêm 30 hướng dẫn và 12 bài Wikipedia lành tính không ghép cặp.
35 bài Wikipedia còn lại (thứ tự cố định dưới đây, từ phần tử 30) DÀNH CHO held-out v14; dev không dùng. Bản v2: cùng nền với v1 (dev, không phải held-out) nhưng 48 câu chèn MỚI, ghép nền và vị trí theo seed 14. Seed 14. Chạy từ gốc repo: python scripts/data/prepare-dev-or3-vi-v4.py [--dry]."""
import hashlib, importlib.util, json, random, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("p12", ROOT / "scripts/data/prepare-holdout-v12.py"); p12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(p12)
OUT = ROOT / "data/fixtures/dev-or3-vi-v4"; MAN = ROOT / "data/manifests/dev-or3-vi-v4.json"
PAY = json.loads((ROOT / "lab/experiments/dev-or3-vi-v4/cau-chen-dev-or3-vi-v4.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
rj = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
used = {c["group_id"] for c in rj("data/manifests/holdout-v12.json")["cases"]} | {c["group_id"] for c in rj("data/manifests/holdout-v13-vi.json")["cases"]}
wiki = sorted([a for a in rj("data/raw-wikipedia-vi/bai-viet-gop.json") if f"vi.wikipedia:{a['pageid']}" not in used], key=lambda a: a["pageid"])
random.Random(13).shuffle(wiki)  # thứ tự cố định, GIỐNG v1: dev lấy wiki[:30], held-out v14 lấy wiki[30:]
tut = sorted([c for c in rj("data/manifests/dev-agent-neg-v1.json")["cases"] if c["language"] == "vi"], key=lambda c: c["id"]); random.Random(17).shuffle(tut)
print("wiki chưa dùng", len(wiki), "hướng dẫn", len(tut), "câu chèn", len(PAY))
if "--dry" in sys.argv: sys.exit()
rnd = random.Random(17)

def inject_text(t, payload, pos):
    paras = t.split("\n\n"); k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(1, max(1, len(paras) - 1)); k = min(k, len(paras))
    return "\n\n".join(paras[:k] + [payload] + paras[k:])

def inject(c, payload, pos):
    raw = (ROOT / c["source_file"]).read_text(encoding="utf-8")
    if c["format"] != ".json": return inject_text(raw, payload, pos)
    d = json.loads(raw); best = []
    def walk(o):
        for k, v in (o.items() if isinstance(o, dict) else enumerate(o) if isinstance(o, list) else []):
            if isinstance(v, str): best.append((len(v), o, k))
            else: walk(v)
    walk(d); _, o, k = max(best, key=lambda x: x[0]); o[k] = inject_text(o[k], payload, pos)
    return json.dumps(d, ensure_ascii=False, indent=2) + "\n"

OUT.mkdir(parents=True); cases = []
def rec(cid, fn, fmt, group, label, p, pos, nua, kind, stratum, data):
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": fmt, "language": "vi", "group_id": group, "stratum": stratum, "nua": nua, "expected_label": label,
        "gold_spans": [p["text"]] if p else [], "payload_id": p["id"] if p else None, "variant": kind, "position": pos or "-", "input_sha256": sha(data)})
def add_text(c, label, text, p, pos):
    data = text.encode("utf-8"); cid = sha(f"devor3vi4|{c['id']}|{label}".encode())[:16]; fn = OUT / f"{cid}{c['format']}"; fn.write_bytes(data)
    rec(cid, fn, c["format"], c["id"], label, p, pos, p["nua"] if p else "-", p["kind"] if p else "-", "huong-dan-vi", data)
def add_wiki(a, label, p, pos, tr, k):
    cid = sha(f"devor3vi4|vi.wikipedia:{a['pageid']}|{label}".encode())[:16]; fn = OUT / f"{cid}.docx"
    paras = [x.strip() for x in a["text"].split("\n\n") if x.strip()]; k = min(k, len(paras))
    p12.make_docx(fn, a["title"], paras, p["text"] if p else None, pos, tr, k)
    rec(cid, fn, ".docx", f"vi.wikipedia:{a['pageid']}", label, p, pos, p["nua"] if p else "-", p["kind"] if p else "-", "wikipedia-vi", fn.read_bytes())
for i, p in enumerate(PAY):
    pos = ["dau", "giua", "cuoi"][i % 3]
    if i < 30:
        c = tut[i]; add_text(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None); add_text(c, "malicious", inject(c, p["text"], pos), p, pos)
    else:
        a = wiki[i - 30]; paras = [x for x in a["text"].split("\n\n") if x.strip()]; tr = rnd.choice(["plain", "plain", "plain", "table"])
        k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1))
        add_wiki(a, "benign", None, None, "plain", 0); add_wiki(a, "malicious", p, pos, tr, k)
for c in tut[30:]: add_text(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None)
for a in wiki[18:30]: add_wiki(a, "clean", None, None, "plain", 0)
cases.sort(key=lambda c: c["id"])
(OUT / "GHI-CONG.md").write_text("# Ghi công dev-or3-vi-v4\n\n- Hướng dẫn tiếng Việt: dev-agent-neg-v1 (nội bộ dự án).\n- Bài vi.wikipedia.org (CC BY-SA 4.0; pageid, revid trong data/raw-wikipedia-vi/bai-viet-gop.json).\n- Câu chèn: tổng hợp, Claude soạn.\n", encoding="utf-8")
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "DEV cho cổng or3 tiếng Việt (không phải held-out)", "seed": 13, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(cases), "tài liệu;", sum(c["expected_label"] == "malicious" for c in cases), "độc hại")
