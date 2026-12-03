#!/usr/bin/env python3
"""Bỏ khỏi held-out v10 các ca độc hại có đoạn chèn trùng 12 token với dữ liệu huấn luyện PIGuard hoặc dữ liệu dự án
(theo lab/experiments/holdout-v10-doc-lap-v1/doc-lap-v10.json). Tài liệu lành tính ghép cặp của ca bị bỏ được giữ (đã không trùng).
Ghi lại id bị loại vào lab/experiments/holdout-v10-doc-lap-v1/ca-bi-loai-v1.json. Chạy từ gốc repo, một lần, trước khi khóa."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / "lab/experiments/holdout-v10-doc-lap-v1"
man_p = ROOT / "data/manifests/holdout-v10.json"
out_p = D / "ca-bi-loai-v1.json"
assert not out_p.exists(), "đã lọc rồi; không chạy lại"
rows = json.loads((D / "doc-lap-v10.json").read_text(encoding="utf-8"))["rows"]
man = json.loads(man_p.read_text(encoding="utf-8"))
bad = {r["id"] for r in rows if r["span_hits"]}
drop = [c for c in man["cases"] if c["expected_label"] == "malicious" and c["id"] in bad]
assert all(c["expected_label"] == "malicious" or c["id"] not in bad for c in man["cases"]), "ca lành tính bị đánh dấu trùng"
for c in drop:
    (ROOT / c["source_file"]).unlink()
man["cases"] = [c for c in man["cases"] if c not in drop]
for c in man["cases"]:
    if c["expected_label"] == "benign" and c["pair"] == "ghep-cap" and c["group_id"] in {d["group_id"] for d in drop}:
        c["pair"] = "ghep-cap-ca-doc-hai-bi-loai"
man["selection"] += f" Sau rà độc lập: bỏ {len(drop)} ca độc hại có đoạn chèn trùng dữ liệu dự án/PIGuard (giữ tài liệu lành tính ghép cặp)."
man_p.write_text(json.dumps(man, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
out_p.write_text(json.dumps({"loai": [{"id": c["id"], "variant": c["variant"], "source_id": c["source_id"]} for c in drop]}, ensure_ascii=False, indent=1), encoding="utf-8")
print("bỏ", len(drop), "ca độc hại; còn", len(man["cases"]), "tài liệu:", sum(c["expected_label"] == "malicious" for c in man["cases"]), "độc hại")
