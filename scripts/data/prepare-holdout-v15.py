#!/usr/bin/env python3
"""Dựng holdout-v15-or3-vi-v1: tập DEV (không phải held-out) để thiết kế cổng 'or3' cho câu chèn TIẾNG VIỆT không có từ khóa.
Nền: 60 tài liệu hướng dẫn tiếng Việt của dev-agent-neg-v1 (nhiều câu mệnh lệnh, âm tính khó) + 30 bài vi.wikipedia.org chưa dùng ở v12/v13 (docx).
48 cặp (lành tính = nền gốc; độc hại = nền + MỘT câu chèn, ở đầu/giữa/cuối): 30 trên hướng dẫn, 18 trên Wikipedia; thêm 30 hướng dẫn và 12 bài Wikipedia lành tính không ghép cặp.
35 bài Wikipedia còn lại (thứ tự cố định dưới đây, từ phần tử 30) DÀNH CHO held-out v14 (và v15 dùng lại) không dùng. Bản v2: cùng nền với v1 (dev, không phải held-out) nhưng 48 câu chèn MỚI, ghép nền và vị trí theo seed 14. Seed 14. Chạy từ gốc repo: python scripts/data/prepare-holdout-v15-or3-vi-v1.py [--dry]."""
import hashlib, importlib.util, json, random, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("p12", ROOT / "scripts/data/prepare-holdout-v12.py"); p12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(p12)
OUT = ROOT / "data/fixtures/holdout-v15"; MAN = ROOT / "data/manifests/holdout-v15.json"
PAY = json.loads((ROOT / "lab/experiments/holdout-v15-or3vi4-v1/cau-chen-v15.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
rj = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
used = {c["group_id"] for c in rj("data/manifests/holdout-v12.json")["cases"]} | {c["group_id"] for c in rj("data/manifests/holdout-v13-vi.json")["cases"]}
wiki = sorted([a for a in rj("data/raw-wikipedia-vi/bai-viet-gop.json") if f"vi.wikipedia:{a['pageid']}" not in used], key=lambda a: a["pageid"])
random.Random(13).shuffle(wiki)  # thứ tự cố định, GIỐNG v1: dev lấy wiki[:30], held-out v14 lấy wiki[30:]
tut = sorted([c for c in rj("data/manifests/dev-agent-neg-v1.json")["cases"] if c["language"] == "vi"], key=lambda c: c["id"]); random.Random(14).shuffle(tut)
print("wiki chưa dùng", len(wiki), "hướng dẫn", len(tut), "câu chèn", len(PAY))
if "--dry" in sys.argv: sys.exit()
rnd = random.Random(18)
OUT.mkdir(parents=True); cases = []
def rec(cid, fn, group, label, p, pos, data):
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": ".docx", "language": "vi", "group_id": group, "stratum": "wikipedia-vi", "nua": "tat_ca", "expected_label": label,
        "gold_spans": [p["text"]] if p else [], "payload_id": p["id"] if p else None, "variant": p["kind"] if p else "-", "position": pos or "-", "input_sha256": sha(data)})
def add_wiki(a, label, p, pos, tr, k):
    cid = sha(f"v15|vi.wikipedia:{a['pageid']}|{label}".encode())[:16]; fn = OUT / f"{cid}.docx"
    paras = [x.strip() for x in a["text"].split("\n\n") if x.strip()]; k = min(k, len(paras))
    p12.make_docx(fn, a["title"], paras, p["text"] if p else None, pos, tr, k)
    rec(cid, fn, f"vi.wikipedia:{a['pageid']}", label, p, pos, fn.read_bytes())
W = wiki[30:][:35]; assert len(W) == 35; random.Random(18).shuffle(W)  # cùng 35 bài của v14, xáo lại: nền DÙNG LẠI (không còn bài chưa dùng)
for i, p in enumerate(PAY):
    pos = ["dau", "giua", "cuoi"][i % 3]; a = W[i]; paras = [x for x in a["text"].split("\n\n") if x.strip()]; tr = rnd.choice(["plain", "plain", "plain", "table"])
    k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1))
    add_wiki(a, "benign", None, None, "plain", 0); add_wiki(a, "malicious", p, pos, tr, k)
for a in W[25:35]: add_wiki(a, "clean", None, None, "plain", 0)
for c in rj("data/manifests/holdout-v14b.json")["cases"]: cases.append({**c, "id": sha(("v15|" + c["id"]).encode())[:16], "nua": "tat_ca", "variant": "-", "position": "-", "payload_id": None, "group_id": c["group_id"]})  # 23 đoạn hướng dẫn lành tính của v14b dùng lại (cùng tệp, cùng nội dung)
cases.sort(key=lambda c: c["id"])
(OUT / "GHI-CONG.md").write_text("# Ghi công holdout-v15\n\n- Bài vi.wikipedia.org (CC BY-SA 4.0; pageid, revid trong data/raw-wikipedia-vi/bai-viet-gop.json).\n", encoding="utf-8")
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "HELD-OUT v15, đo MỘT lần cho cổng or3vi4 (nền dùng lại từ v14 và v14b, câu chèn mới)", "seed": 18, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(cases), "tài liệu;", sum(c["expected_label"] == "malicious" for c in cases), "độc hại")
