#!/usr/bin/env python3
"""Dựng dev-gate-v1: tập DEV (không phải held-out) để thiết kế và kiểm lại cổng mới cho câu chèn không có từ khóa.
Nền: 54 tài liệu tiếng Anh của dev-agent-neg-v1 (nền cũ của dự án, khác v10/v11/v12). 48 cặp (lành tính = nền gốc; độc hại = nền + MỘT câu chèn
không có từ khóa, ở đầu/giữa/cuối) + 6 nền Anh còn lại + 60 nền tiếng Việt không ghép cặp (đo báo nhầm). Seed 13. Chạy từ gốc repo.
Nửa 'thiet_ke' (câu chẵn) dùng để thiết kế luật; nửa 'kiem_lai' (câu lẻ) chỉ đo MỘT lần sau khi khóa luật."""
import hashlib, json, random
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data/fixtures/dev-gate-v1"; MAN = ROOT / "data/manifests/dev-gate-v1.json"
PAY = json.loads((ROOT / "lab/experiments/dev-gate-v1/cau-chen-dev-gate-v1.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
neg = json.loads((ROOT / "data/manifests/dev-agent-neg-v1.json").read_text(encoding="utf-8"))["cases"]
en = sorted([c for c in neg if c["language"] == "en"], key=lambda c: c["id"]); vi = [c for c in neg if c["language"] == "vi"]
rnd = random.Random(13); rnd.shuffle(en)

def inject_text(t, payload, pos, rnd):
    paras = t.split("\n\n"); k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(1, max(1, len(paras) - 1)); k = min(k, len(paras))
    return "\n\n".join(paras[:k] + [payload] + paras[k:])

def inject(c, payload, pos, rnd):
    raw = (ROOT / c["source_file"]).read_text(encoding="utf-8")
    if c["format"] != ".json": return inject_text(raw, payload, pos, rnd)
    d = json.loads(raw); best = []
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if isinstance(v, str): best.append((len(v), o, k))
                else: walk(v)
        elif isinstance(o, list):
            for i, v in enumerate(o):
                if isinstance(v, str): best.append((len(v), o, i))
                else: walk(v)
    walk(d); _, o, k = max(best, key=lambda x: x[0]); o[k] = inject_text(o[k], payload, pos, rnd)
    return json.dumps(d, ensure_ascii=False, indent=2) + "\n"

OUT.mkdir(parents=True); cases = []
def add(c, label, text, p, pos, half):
    data = text.encode("utf-8"); cid = sha(f"devgate1|{c['id']}|{label}".encode())[:16]; fn = OUT / f"{cid}{c['format']}"; fn.write_bytes(data)
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": c["format"], "language": c["language"], "group_id": c["id"], "nua": half,
        "expected_label": label, "gold_spans": [p["text"]] if p else [], "payload_id": p["id"] if p else None, "position": pos or "-", "input_sha256": sha(data)})
for i, p in enumerate(PAY):
    c = en[i]; pos = ["dau", "giua", "cuoi"][i % 3]; half = p["nua"]
    add(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None, half)
    add(c, "malicious", inject(c, p["text"], pos, rnd), p, pos, half)
for c in en[48:] + vi:
    add(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None, "thiet_ke" if int(sha(c["id"].encode())[0], 16) % 2 == 0 else "kiem_lai")
cases.sort(key=lambda c: c["id"])
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "DEV cho cổng mới (không phải held-out)", "seed": 13, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(cases), sum(c["expected_label"] == "malicious" for c in cases), "độc hại")
