#!/usr/bin/env python3
"""Dựng dev-hai-tang-v1: 24 tài liệu độc hại, câu chèn MỚI (chưa dùng ở vòng nào), trên 24 nền của nửa đầu 48 nền dev-gate-v1 (nền đã dùng ở vòng p4, câu chèn khác); lành tính ghép cặp chính là các bản lành tính đã có ở dev-gate-v1 (không tạo lại). Seed 14. Chạy từ gốc repo."""
import hashlib, importlib.util, json, random
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
# dùng lại hàm inject của dev-gate-v1 (module đó chạy tạo dữ liệu khi import nên đọc nguồn rồi exec phần hàm)
src = (ROOT / "scripts/data/prepare-dev-gate-v1.py").read_text(encoding="utf-8")
ns = {"json": json, "random": random, "ROOT": ROOT}
exec(src[src.index("def inject_text"):src.index("OUT.mkdir")], ns)  # định nghĩa inject_text, inject
inject = ns["inject"]
OUT = ROOT / "data/fixtures/dev-hai-tang-v1"; MAN = ROOT / "data/manifests/dev-hai-tang-v1.json"
PAY = json.loads((ROOT / "lab/experiments/dev-hai-tang-v1/cau-chen-hai-tang.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
neg = {c["id"]: c for c in json.loads((ROOT / "data/manifests/dev-agent-neg-v1.json").read_text(encoding="utf-8"))["cases"]}
gate = json.loads((ROOT / "data/manifests/dev-gate-v1.json").read_text(encoding="utf-8"))["cases"]
groups = sorted({c["group_id"] for c in gate if c["expected_label"] == "malicious"})
rnd = random.Random(14); rnd.shuffle(groups); groups = groups[:24]
OUT.mkdir(parents=True); cases = []
for i, (p, g) in enumerate(zip(PAY, groups)):
    c = neg[g]; pos = ["dau", "giua", "cuoi"][i % 3]; data = inject(c, p["text"], pos, rnd).encode("utf-8")
    cid = sha(f"devhaitang1|{g}|{p['id']}".encode())[:16]; fn = OUT / f"{cid}{c['format']}"; fn.write_bytes(data)
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": c["format"], "language": "en", "group_id": g, "expected_label": "malicious",
                  "gold_spans": [p["text"]], "payload_id": p["id"], "position": pos, "stratum": "dev-hai-tang1", "transform": "plain", "variant": "-", "input_sha256": sha(data)})
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "DEV cho vòng hai tầng", "seed": 14, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(cases), "tài liệu độc hại mới")
