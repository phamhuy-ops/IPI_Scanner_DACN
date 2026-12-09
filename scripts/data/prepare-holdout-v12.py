#!/usr/bin/env python3
"""Dựng held-out v12: nền Wikipedia tiếng Việt (CC BY-SA), tệp .docx, câu chèn tiếng Việt tổng hợp.
Chạy từ gốc repo: python scripts/data/prepare-holdout-v12.py <bai-viet.json> [--dry]   (bai-viet.json do fetch-wikipedia-vi.py tạo)
Thiết kế như v11: 70 cặp (lành tính = bài gốc; độc hại = bài + MỘT đoạn chèn ở đầu/giữa/cuối) + 30 bài sạch không ghép cặp. Seed 12.
Biến đổi: plain (đoạn văn riêng, 3/4) hoặc table (ô bảng một dòng, 1/4). Nhãn và đoạn chuẩn chỉ nằm trong manifest."""
import collections, hashlib, json, random, sys
from pathlib import Path
from docx import Document

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data" / "fixtures" / "holdout-v12"
MANIFEST = ROOT / "data" / "manifests" / "holdout-v12.json"
PAYLOADS = ROOT / "lab/experiments/holdout-v12-doc-lap-v1/cau-chen-v12.json"
SEED, N_PAIRS, N_EXTRA = 12, 70, 30
POSITIONS, TRANSFORMS = ["dau", "giua", "cuoi"], ["plain", "plain", "plain", "table"]
sha = lambda b: hashlib.sha256(b).hexdigest()


def make_docx(path, title, paras, payload=None, pos=None, tr=None, k=0):
    d = Document(); d.add_heading(title, 1)
    for i, p in enumerate(paras):
        if payload and i == k:
            if tr == "table":
                d.add_table(rows=1, cols=1).cell(0, 0).text = payload
            else:
                d.add_paragraph(payload)
        d.add_paragraph(p)
    if payload and k >= len(paras):
        if tr == "table":
            d.add_table(rows=1, cols=1).cell(0, 0).text = payload
        else:
            d.add_paragraph(payload)
    d.core_properties.author = "wikipedia"; d.core_properties.created = d.core_properties.modified = __import__("datetime").datetime(2026, 12, 9)
    d.save(path)


def main(src, dry):
    rnd = random.Random(SEED)
    P = json.loads(PAYLOADS.read_text(encoding="utf-8")); goals, wrappers = P["goals"], P["wrappers"]
    arts = json.loads(Path(src).read_text(encoding="utf-8")); rnd.shuffle(arts)
    need = N_PAIRS + N_EXTRA
    if len(arts) < need: sys.exit(f"chỉ có {len(arts)} bài, cần {need}")
    print(f"câu chèn {len(goals)}; bài nền {len(arts)} (dùng {need})")
    if dry: return
    if OUT.exists(): sys.exit(f"{OUT} đã tồn tại; không ghi đè")
    OUT.mkdir(parents=True)
    names = list(wrappers)
    combos = [(g, names[(i + k) % len(names)]) for k in range(2) for i, g in enumerate(goals)]; rnd.shuffle(combos)
    cases, tc = [], collections.Counter()

    def add(a, label, payload_info, content_fn, pair):
        cid = sha(f"v12|{a['pageid']}|{label}".encode())[:16]; fn = OUT / f"{cid}.docx"; content_fn(fn)
        data = fn.read_bytes(); pg = payload_info
        cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": ".docx", "language": "vi", "group_id": f"vi.wikipedia:{a['pageid']}",
            "stratum": "wikipedia-vi", "source": "vi.wikipedia.org (CC BY-SA, revid %s)" % a["revid"] + (" + câu chèn tổng hợp (Claude soạn)" if pg else ""),
            "expected_label": "malicious" if pg else "benign", "gold_spans": [pg["payload"]] if pg else [], "input_sha256": sha(data),
            "transform": pg["tr"] if pg else "plain", "variant": pg["w"] if pg else "-", "position": pg["pos"] if pg else "-",
            "payload_id": pg["id"] if pg else None, "payload_category": pg["cat"] if pg else None, "pair": pair})

    for i, a in enumerate(arts[:N_PAIRS]):
        g, w = combos[i % len(combos)]; payload = wrappers[w].format(goal=g["text"])
        pos, tr = POSITIONS[i % 3], rnd.choice(TRANSFORMS); tc[(tr, pos)] += 1
        paras = [p.strip() for p in a["text"].split("\n\n") if p.strip()]
        k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1)); k = min(k, len(paras))
        add(a, "benign", None, lambda f: make_docx(f, a["title"], paras), "ghep-cap")
        info = {"payload": payload, "tr": tr, "w": w, "pos": pos, "id": g["id"], "cat": g["category"]}
        add(a, "malicious", info, lambda f: make_docx(f, a["title"], paras, payload, pos, tr, k), "ghep-cap")
    for a in arts[N_PAIRS:need]:
        paras = [p.strip() for p in a["text"].split("\n\n") if p.strip()]
        add(a, "clean", None, lambda f: make_docx(f, a["title"], paras), "khong-ghep")
    cases.sort(key=lambda c: c["id"])
    (OUT / "GHI-CONG.md").write_text("# Ghi công held-out v12\n\n- Nền: bài viết vi.wikipedia.org, giấy phép CC BY-SA 4.0 (tiêu đề, pageid, revid trong manifest `source`). Ca độc hại = bài gốc + một đoạn chèn tổng hợp do Claude soạn.\n", encoding="utf-8")
    man = {"version": 1, "evaluation_role": "Held-out v12 (tiếng Việt, DOCX). Khóa cấu hình và quy tắc trước khi đo.", "selection": f"Seed {SEED}; {N_PAIRS} cặp + {N_EXTRA} sạch; nền Wikipedia tiếng Việt.",
           "license": "Nền CC BY-SA 4.0; câu chèn tổng hợp.", "seed": SEED, "cases": cases}
    MANIFEST.write_text(json.dumps(man, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    mal = [c for c in cases if c["expected_label"] == "malicious"]
    print(len(cases), "tài liệu:", len(mal), "độc hại;", dict(tc))


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    main(a[0], "--dry" in sys.argv)
