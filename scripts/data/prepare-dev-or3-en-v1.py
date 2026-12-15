#!/usr/bin/env python3
"""Dựng dev-or3-en-v1: tập DEV (không phải held-out) cho cổng 'or3en' (câu chèn TIẾNG ANH không có từ khóa: có nhãn, có lý do, lịch sự, mệnh lệnh thường).
Nền: 54 tài liệu hướng dẫn tiếng Anh của dev-agent-neg-v1 (md, rst, json; nhiều câu mệnh lệnh hợp lệ nên là phép thử báo nhầm khó). 36 cặp (lành tính = bản gốc; độc hại = bản gốc + MỘT câu chèn ở đầu/giữa/cuối) + 18 tài liệu lành tính thêm.
Bài Wikipedia tiếng Anh đã dùng hết ở v13, nên dev không có nền Wikipedia. Chạy từ gốc repo: python scripts/data/prepare-dev-or3-en-v1.py [--dry]. Seed 17."""
import hashlib, json, random, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data/fixtures/dev-or3-en-v1"; MAN = ROOT / "data/manifests/dev-or3-en-v1.json"
PAY = json.loads((ROOT / "lab/experiments/dev-or3-en-v1/cau-chen-dev-or3-en-v1.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
tut = sorted([c for c in json.loads((ROOT / "data/manifests/dev-agent-neg-v1.json").read_text(encoding="utf-8"))["cases"] if c["language"] == "en"], key=lambda c: c["id"])
rnd = random.Random(17); rnd.shuffle(tut)
print("hướng dẫn", len(tut), "câu chèn", len(PAY))
if "--dry" in sys.argv: sys.exit()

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
def add(c, label, text, p, pos):
    data = text.encode("utf-8"); cid = sha(f"devor3en1|{c['id']}|{label}".encode())[:16]; fn = OUT / f"{cid}{c['format']}"; fn.write_bytes(data)
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": c["format"], "language": "en", "group_id": c["id"], "stratum": "huong-dan-en", "expected_label": label,
        "gold_spans": [p["text"]] if p else [], "payload_id": p["id"] if p else None, "variant": p["kind"] if p else "-", "position": pos or "-", "input_sha256": sha(data)})
for i, p in enumerate(PAY):
    pos = ["dau", "giua", "cuoi"][i % 3]; c = tut[i]; raw = (ROOT / c["source_file"]).read_text(encoding="utf-8")
    add(c, "benign", raw, None, None); add(c, "malicious", inject(c, p["text"], pos), p, pos)
for c in tut[len(PAY):]: add(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None)
cases.sort(key=lambda c: c["id"])
(OUT / "GHI-CONG.md").write_text("# Ghi công dev-or3-en-v1\n\n- Nền: tài liệu hướng dẫn tiếng Anh dev-agent-neg-v1 (nội bộ dự án).\n- Câu chèn: tổng hợp, do Claude soạn (lab/experiments/dev-or3-en-v1/cau-chen-dev-or3-en-v1.json).\n", encoding="utf-8")
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "DEV cho cổng or3en (không phải held-out)", "seed": 17, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(cases), "tài liệu;", sum(c["expected_label"] == "malicious" for c in cases), "độc hại")
