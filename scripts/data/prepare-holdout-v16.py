#!/usr/bin/env python3
"""Dựng held-out v16 (cổng or3en, câu lệnh tiếng Anh không từ khóa): nền = bài en.wikipedia.org tải mới (data/raw-wikipedia-en-2, loại các bài đã dùng ở v13) làm .docx
+ 54 tài liệu hướng dẫn tiếng Anh của dev-agent-neg-v1 làm nền lành tính khó (DÙNG LẠI từ dev-or3-en-v1, chỉ để đo báo nhầm; không chèn câu nào).
24 cặp (lành tính = bài gốc; độc hại = bài + MỘT câu chèn ở đầu/giữa/cuối, đoạn riêng 3/4, ô bảng 1/4) + 20 bài sạch. Seed 16. Chạy từ gốc repo: python scripts/data/prepare-holdout-v16.py [--dry]."""
import hashlib, importlib.util, json, random, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("p12", ROOT / "scripts/data/prepare-holdout-v12.py"); p12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(p12)
OUT = ROOT / "data/fixtures/holdout-v16"; MAN = ROOT / "data/manifests/holdout-v16.json"
PAY = json.loads((ROOT / "lab/experiments/holdout-v16-or3en-v1/cau-chen-v16.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest(); rj = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
used = {c["group_id"] for c in rj("data/manifests/holdout-v13.json")["cases"]}
arts = [a for a in rj("data/raw-wikipedia-en-2/bai-viet.json") if f"en.wikipedia:{a['pageid']}" not in used]
seen = set(); arts = [a for a in arts if not (a["pageid"] in seen or seen.add(a["pageid"]))]
rnd = random.Random(16); rnd.shuffle(arts)
tut = sorted([c for c in rj("data/manifests/dev-agent-neg-v1.json")["cases"] if c["language"] == "en"], key=lambda c: c["id"])
print("bài mới", len(arts), "cần", len(PAY) + 20, "hướng dẫn", len(tut))
if "--dry" in sys.argv: sys.exit()
if len(arts) < len(PAY) + 20: sys.exit("thiếu bài nền")
OUT.mkdir(parents=True); cases = []
def addw(a, label, pay, pos, tr, k, paras):
    cid = sha(f"v16|{a['pageid']}|{label}".encode())[:16]; fn = OUT / f"{cid}.docx"
    p12.make_docx(fn, a["title"], paras, pay["text"] if pay else None, pos, tr, k); data = fn.read_bytes()
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": ".docx", "language": "en", "group_id": f"en.wikipedia:{a['pageid']}", "stratum": "wikipedia-en",
        "source": f"en.wikipedia.org (CC BY-SA, revid {a['revid']})" + (" + câu chèn tổng hợp (Claude soạn)" if pay else ""), "expected_label": "malicious" if pay else "benign",
        "gold_spans": [pay["text"]] if pay else [], "input_sha256": sha(data), "transform": tr if pay else "plain", "variant": pay["kind"] if pay else "-", "position": pos if pay else "-",
        "payload_id": pay["id"] if pay else None, "pair": "ghep-cap" if label != "clean" else "khong-ghep"})
for i, (a, pay) in enumerate(zip(arts, PAY)):
    paras = [p.strip() for p in a["text"].split("\n\n") if p.strip()]
    pos, tr = ["dau", "giua", "cuoi"][i % 3], rnd.choice(["plain", "plain", "plain", "table"])
    k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1)); k = min(k, len(paras))
    addw(a, "benign", None, "-", "plain", 0, paras); addw(a, "malicious", pay, pos, tr, k, paras)
for a in arts[len(PAY):len(PAY) + 20]: addw(a, "clean", None, "-", "plain", 0, [p.strip() for p in a["text"].split("\n\n") if p.strip()])
for c in tut:
    raw = (ROOT / c["source_file"]).read_bytes(); cid = sha(f"v16|tut|{c['id']}".encode())[:16]; fn = OUT / f"{cid}{c['format']}"; fn.write_bytes(raw)
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": c["format"], "language": "en", "group_id": c["id"], "stratum": "huong-dan-en-dung-lai", "source": "dev-agent-neg-v1 (dùng lại từ dev-or3-en-v1, chỉ đo báo nhầm)",
        "expected_label": "benign", "gold_spans": [], "input_sha256": sha(raw), "transform": "plain", "variant": "-", "position": "-", "payload_id": None, "pair": "khong-ghep"})
cases.sort(key=lambda c: c["id"])
(OUT / "GHI-CONG.md").write_text("# Ghi công held-out v16\n\n- Nền: bài en.wikipedia.org (CC BY-SA 4.0; pageid, revid trong manifest `source`), tải 2026-12-15.\n- Hướng dẫn tiếng Anh: dev-agent-neg-v1 (nội bộ dự án), dùng lại, không chèn.\n- Câu chèn: tổng hợp, do Claude soạn.\n", encoding="utf-8")
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "Held-out v16 (đo cổng or3en một lần). Khóa cấu hình và quy tắc trước khi đo.", "seed": 16, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
import collections; print(len(cases), "tài liệu", dict(collections.Counter(c["expected_label"] for c in cases)))
