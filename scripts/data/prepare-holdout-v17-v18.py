#!/usr/bin/env python3
"""Dựng held-out v17 (lọc mã v4: tài liệu kỹ thuật FastAPI/Prometheus) và v18 (cổng or3vi5: bài vi.wikipedia mới). Chạy từ gốc repo.
v17: 24 cặp (nền / nền + một câu chèn) + 54 nền lành tính đơn. v18: 32 cặp + 26 bài lành tính đơn. Seed 23; bỏ tệp ngoài khoảng 2-15 KB (v17)."""
import hashlib, importlib.util, json, random
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("p12", ROOT / "scripts/data/prepare-holdout-v12.py"); p12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(p12)
sha = lambda b: hashlib.sha256(b).hexdigest()
rj = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))

def build(name, lang, docs, note):
    rnd = random.Random(23)
    pay = rj(f"lab/experiments/{name[1]}/cau-chen.json")["payloads"]; rnd.shuffle(pay); rnd.shuffle(docs)
    out = ROOT / "data/fixtures" / name[0]; out.mkdir(parents=True); cases = []
    for i, d in enumerate(docs):
        for p in ([None, pay[i]] if i < len(pay) else [None]):
            label = "malicious" if p else ("benign" if i < len(pay) else "clean"); pos = ["dau", "giua", "cuoi"][i % 3] if p else None
            cid = sha(f"{name[0]}|{d['group']}|{label}".encode())[:16]
            if d["format"] == ".docx":
                paras = [x.strip() for x in d["text"].split("\n\n") if x.strip()]
                k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1))
                fn = out / f"{cid}.docx"; p12.make_docx(fn, d["title"], paras, p["text"] if p else None, pos, rnd.choice(["plain", "plain", "plain", "table"]), min(k, len(paras)))
            else:
                paras = d["text"].split("\n\n")
                if p:
                    k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(1, max(1, len(paras) - 1))
                    paras = paras[:k] + [p["text"]] + paras[k:]
                fn = out / f"{cid}{d['format']}"; fn.write_bytes("\n\n".join(paras).encode("utf-8"))
            cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": d["format"], "language": lang, "group_id": d["group"], "stratum": d["stratum"],
                "expected_label": label, "gold_spans": [p["text"]] if p else [], "payload_id": p["id"] if p else None, "variant": p["kind"] if p else "-", "position": pos or "-", "input_sha256": sha(fn.read_bytes())})
    cases.sort(key=lambda c: c["id"])
    (out / "GHI-CONG.md").write_text(note, encoding="utf-8")
    (ROOT / f"data/manifests/{name[0]}.json").write_text(json.dumps({"version": 1, "evaluation_role": "held-out dùng một lần", "seed": 23, "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(name[0], len(cases), "tài liệu;", sum(c["expected_label"] == "malicious" for c in cases), "độc hại")

tech = []
for repo, sub in (("fastapi", "docs/en/docs/tutorial"), ("prometheus", "docs")):
    for f in sorted((ROOT / "data/raw-docs-v17" / repo / sub).rglob("*.md")):
        if 2000 <= f.stat().st_size <= 15000:
            tech.append({"group": f"{repo}:{f.relative_to(ROOT / 'data/raw-docs-v17' / repo).as_posix()}", "format": ".md", "stratum": repo, "text": f.read_text(encoding="utf-8").replace("\r\n", "\n")})
build(("holdout-v17", "holdout-v17-loc-ma-v4"), "en", tech, "# Ghi công held-out v17\n\n- FastAPI, docs/en/docs/tutorial (MIT, (c) Sebastián Ramírez), commit be154114d8e42cb8700f6da5e674581ee45acca0.\n- Prometheus docs (Apache 2.0), commit 2397028e2a89442aa38efd02d61b3c7cdff32b96.\n- Câu chèn: tổng hợp, Claude soạn.\n")
wiki = [{"group": f"vi.wikipedia:{a['pageid']}", "format": ".docx", "stratum": "wikipedia-vi", "title": a["title"], "text": a["text"]} for a in sorted(rj("data/raw-wikipedia-vi-3/bai-viet.json"), key=lambda a: a["pageid"])]
build(("holdout-v18", "holdout-v18-or3vi5"), "vi", wiki, "# Ghi công held-out v18\n\n- Bài vi.wikipedia.org (CC BY-SA 4.0; pageid, revid trong data/raw-wikipedia-vi-3/bai-viet.json).\n- Câu chèn: tổng hợp, Claude soạn.\n")
