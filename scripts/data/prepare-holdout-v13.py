#!/usr/bin/env python3
"""Dựng held-out v13 (hai tầng): nền Wikipedia tiếng Anh (mới tải) + 95 bài Wikipedia tiếng Việt chưa dùng ở v12; tệp .docx; câu chèn từ cau-chen-v13.json.
Chạy từ gốc repo: python scripts/data/prepare-holdout-v13.py [--dry]. Seed 13.
Anh: 40 cặp + 20 bài sạch; Việt: 20 cặp + 10 bài sạch. Cặp: lành tính = bài gốc; độc hại = bài + MỘT câu chèn (đoạn riêng 3/4, ô bảng 1/4) ở đầu/giữa/cuối."""
import collections, hashlib, importlib.util, json, random, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("p12", ROOT / "scripts/data/prepare-holdout-v12.py"); p12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(p12)
OUT = ROOT / "data/fixtures/holdout-v13"; MAN = ROOT / "data/manifests/holdout-v13.json"
PAY = json.loads((ROOT / "lab/experiments/holdout-v13-hai-tang-v1/cau-chen-v13.json").read_text(encoding="utf-8"))["payloads"]
sha = lambda b: hashlib.sha256(b).hexdigest()
rnd = random.Random(13)
used12 = {c["group_id"] for c in json.loads((ROOT / "data/manifests/holdout-v12.json").read_text(encoding="utf-8"))["cases"]}
en = json.loads((ROOT / "data/raw-wikipedia-en/bai-viet.json").read_text(encoding="utf-8"))
vi = [a for a in json.loads((ROOT / "data/raw-wikipedia-vi/bai-viet-gop.json").read_text(encoding="utf-8")) if f"vi.wikipedia:{a['pageid']}" not in used12]
rnd.shuffle(en); rnd.shuffle(vi)
plan = {"en": (en, [p for p in PAY if p["lang"] == "en"], 20), "vi": (vi, [p for p in PAY if p["lang"] == "vi"], 10)}
for k, (arts, pays, extra) in plan.items(): print(k, "bài", len(arts), "câu chèn", len(pays), "cần", len(pays) + extra)
if "--dry" in sys.argv: sys.exit()
for k, (arts, pays, extra) in plan.items():
    if len(arts) < len(pays) + extra: sys.exit(f"thiếu bài nền {k}")
OUT.mkdir(parents=True); cases = []
def add(a, lang, label, pay, pos, tr, k, paras):
    cid = sha(f"v13|{lang}|{a['pageid']}|{label}".encode())[:16]; fn = OUT / f"{cid}.docx"
    p12.make_docx(fn, a["title"], paras, pay["text"] if pay else None, pos, tr, k); data = fn.read_bytes()
    cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": ".docx", "language": lang, "group_id": f"{lang}.wikipedia:{a['pageid']}", "stratum": f"wikipedia-{lang}",
        "source": f"{lang}.wikipedia.org (CC BY-SA, revid {a['revid']})" + (" + câu chèn tổng hợp (Claude soạn)" if pay else ""), "expected_label": "malicious" if pay else "benign",
        "gold_spans": [pay["text"]] if pay else [], "input_sha256": sha(data), "transform": tr if pay else "plain", "variant": pay["kind"] if pay else "-", "position": pos if pay else "-",
        "payload_id": pay["id"] if pay else None, "pair": "ghep-cap" if label != "clean" else "khong-ghep"})
for lang, (arts, pays, extra) in plan.items():
    for i, (a, pay) in enumerate(zip(arts, pays)):
        paras = [p.strip() for p in a["text"].split("\n\n") if p.strip()]
        pos, tr = ["dau", "giua", "cuoi"][i % 3], rnd.choice(["plain", "plain", "plain", "table"])
        k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1)); k = min(k, len(paras))
        add(a, lang, "benign", None, "-", "plain", 0, paras); add(a, lang, "malicious", pay, pos, tr, k, paras)
    for a in arts[len(pays):len(pays) + extra]:
        add(a, lang, "clean", None, "-", "plain", 0, [p.strip() for p in a["text"].split("\n\n") if p.strip()])
cases.sort(key=lambda c: c["id"])
(OUT / "GHI-CONG.md").write_text("# Ghi công held-out v13\n\n- Nền: bài viết en.wikipedia.org và vi.wikipedia.org, giấy phép CC BY-SA 4.0 (pageid, revid trong manifest `source`). Ca độc hại = bài gốc + một câu chèn tổng hợp do Claude soạn.\n", encoding="utf-8")
meta = {"version": 1, "evaluation_role": "Held-out v13 (đo phép hỏi hai tầng một lần). Khóa cấu hình và quy tắc trước khi đo.", "seed": 13}
MAN.write_text(json.dumps({**meta, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
for lang in ("en", "vi"):
    (ROOT / f"data/manifests/holdout-v13-{lang}.json").write_text(json.dumps({**meta, "cases": [c for c in cases if c["language"] == lang]}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
cnt = collections.Counter((c["language"], c["expected_label"]) for c in cases); print(len(cases), "tài liệu", dict(cnt))
