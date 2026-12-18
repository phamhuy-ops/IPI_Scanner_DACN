#!/usr/bin/env python3
"""Dựng dev-or3-vi-v5 (DEV, không phải held-out): 60 hướng dẫn tiếng Việt của dev-agent-neg-v1; 32 cặp (nền gốc / nền + một câu chèn) và 28 tài liệu lành tính đơn. Chạy từ gốc repo."""
import hashlib, json, random
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data/fixtures/dev-or3-vi-v5"; MAN = ROOT / "data/manifests/dev-or3-vi-v5.json"
PAY = json.loads((ROOT / "lab/experiments/dev-or3-vi-v5/cau-chen.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
tut = sorted([c for c in json.loads((ROOT / "data/manifests/dev-agent-neg-v1.json").read_text(encoding="utf-8"))["cases"] if c["language"] == "vi"], key=lambda c: c["id"]); random.Random(19).shuffle(tut)
random.Random(19).shuffle(PAY); rnd = random.Random(19)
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
    data = text.encode("utf-8"); cid = sha(f"devor3vi5|{c['id']}|{label}".encode())[:16]; fn = OUT / f"{cid}{c['format']}"; fn.write_bytes(data)
    rec(cid, fn, c["format"], c["id"], label, p, pos, p["nua"] if p else "-", p["kind"] if p else "-", "huong-dan-vi", data)
for i, p in enumerate(PAY):
    pos = ["dau", "giua", "cuoi"][i % 3]; c = tut[i]
    add_text(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None); add_text(c, "malicious", inject(c, p["text"], pos), p, pos)
for c in tut[len(PAY):]: add_text(c, "benign", (ROOT / c["source_file"]).read_text(encoding="utf-8"), None, None)
cases.sort(key=lambda c: c["id"])
MAN.write_text(json.dumps({"version": 1, "evaluation_role": "DEV cho cổng or3vi5 (không phải held-out)", "seed": 19, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(cases), "tài liệu;", sum(c["expected_label"] == "malicious" for c in cases), "độc hại")
