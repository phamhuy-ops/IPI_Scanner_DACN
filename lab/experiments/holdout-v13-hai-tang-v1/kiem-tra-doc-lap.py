#!/usr/bin/env python3
"""Kiểm tra tính độc lập của held-out v13 (chạy trước khi đo bất kỳ model nào).

Ba phép (bản v13: đọc .docx; loại thư mục tải nền Wikipedia khỏi đối chiếu vì là nguồn của chính tập) kiểm, đều trên văn bản chuẩn hóa (NFKC, casefold, token \\w+):
  1. Trùng dữ liệu huấn luyện PIGuard (train.json của leolee99/PIGuard).
  2. Trùng dữ liệu của dự án: mọi tệp văn bản/JSON/JSONL dưới data/ (v1–v10, dev, test, nguồn ngoài), trừ chính v13.
  3. Liên kết giữa các nhóm trong v13: nhóm nào chung đoạn 12 token với nhóm khác.
Tiêu chí "trùng": một đoạn 12 token liên tiếp của tài liệu hoặc của đoạn chèn (gold_span) có trong văn bản đối chiếu;
đoạn chèn ngắn hơn 12 token thì kiểm chuỗi con nguyên văn. Không bắt được diễn đạt lại hoặc cùng khuôn câu.
Lệnh: python kiem-tra-doc-lap.py --train <train.json của PIGuard> --out <file.json>
"""
import argparse, collections, hashlib, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
N = 12
SKIP_PREFIX = ("data/fixtures/holdout-v13/", "data/manifests/holdout-v13", "data/raw-wikipedia-vi", "data/raw-wikipedia-en")
TEXT_EXT = {".txt", ".md", ".rst", ".html", ".csv"}


def toks(s):
    return re.findall(r"\w+", unicodedata.normalize("NFKC", s).casefold())


def shingles(t):
    return {hash(tuple(t[i:i + N])) for i in range(len(t) - N + 1)}


def leaves(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from leaves(v)
    elif isinstance(o, list):
        for v in o:
            yield from leaves(v)


def corpus_texts(path):
    ext = path.suffix
    if ext in TEXT_EXT:
        yield path.read_text(encoding="utf-8", errors="replace")
    elif ext == ".json":
        try:
            yield from leaves(json.loads(path.read_text(encoding="utf-8")))
        except Exception:
            yield path.read_text(encoding="utf-8", errors="replace")
    elif ext == ".jsonl":
        with open(path, encoding="utf-8", errors="replace") as f:
            for line in f:
                try:
                    yield from leaves(json.loads(line))
                except Exception:
                    continue


def corpus_label(rel):
    p = rel.split("/")
    return "/".join(p[:3]) if p[0] == "data" and len(p) > 3 else "/".join(p[:2])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--train")
    ap.add_argument("--out")
    a = ap.parse_args()
    if not a.train or not a.out:
        ap.error("cần --train và --out")
    if Path(a.out).exists():
        sys.exit(f"{a.out} đã tồn tại; không ghi đè")
    man = json.loads((ROOT / "data/manifests/holdout-v13.json").read_text(encoding="utf-8"))
    cases = []
    for c in man["cases"]:
        d = __import__("docx").Document(ROOT / c["source_file"])
        t = chr(10).join([p.text for p in d.paragraphs] + [tb.cell(0, 0).text for tb in d.tables])
        cases.append({**c, "tok": toks(t), "spans": [toks(s) for s in c["gold_spans"]]})
    doc_sh, span_sh = collections.defaultdict(set), collections.defaultdict(set)
    for c in cases:
        for h in shingles(c["tok"]):
            doc_sh[h].add(c["id"])
        for k, st in enumerate(c["spans"]):
            for h in shingles(st):
                span_sh[h].add((c["id"], k))
    short = {}  # đoạn chèn ngắn: chuỗi chuẩn hóa -> [(id, k)]
    for c in cases:
        for k, st in enumerate(c["spans"]):
            if 0 < len(st) < N:
                short.setdefault(" " + " ".join(st) + " ", []).append((c["id"], k))

    doc_hits = collections.defaultdict(collections.Counter)  # id -> nguồn đối chiếu -> số văn bản trùng
    span_hits = collections.defaultdict(collections.Counter)
    scanned = collections.Counter()

    def scan(label, text):
        t = toks(text)
        scanned[label] += 1
        hit_d, hit_s = set(), set()
        for h in shingles(t):
            hit_d.update(doc_sh.get(h, ()))
            hit_s.update(span_sh.get(h, ()))
        padded = " " + " ".join(t) + " " if short else ""
        for s, ids in short.items():
            if s in padded:
                hit_s.update(ids)
        for cid in hit_d:
            doc_hits[cid][label] += 1
        for cid, _k in hit_s:
            span_hits[cid][label] += 1

    raw = Path(a.train).read_bytes()
    for ex in json.loads(raw):
        scan("PIGuard-train/" + ex["source"], ex["prompt"])
    for p in sorted((ROOT / "data").rglob("*")):
        rel = p.relative_to(ROOT).as_posix()
        if not p.is_file() or rel.startswith(SKIP_PREFIX) or p.suffix not in TEXT_EXT | {".json", ".jsonl"}:
            continue
        for text in corpus_texts(p):
            if len(text) >= 40:
                scan(corpus_label(rel), text)

    # liên kết giữa các nhóm trong v13 (union-find qua đoạn 12 token chung giữa tài liệu khác nhóm)
    grp = {c["id"]: c["group_id"] for c in cases}
    parent = {g: g for g in set(grp.values())}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    cross = 0
    for h, ids in doc_sh.items():
        gs = {grp[i] for i in ids}
        if len(gs) > 1:
            cross += 1
            first = next(iter(gs))
            for g in gs:
                parent[find(g)] = find(first)
    comps = collections.Counter(find(g) for g in parent)
    big = sorted(comps.values(), reverse=True)

    rows = []
    for c in cases:
        sh = span_hits.get(c["id"], {})
        dh = doc_hits.get(c["id"], {})
        rows.append({"id": c["id"], "stratum": c["stratum"], "label": c["expected_label"], "group_id": c["group_id"],
                     "span_hits": dict(sh), "doc_hits": dict(dh)})

    mal = lambda r: r["label"] == "malicious"
    ben = lambda r: r["label"] == "benign"
    pg = lambda r, key: any(k.startswith("PIGuard-train") for k in r[key])
    pr = lambda r, key: any(not k.startswith("PIGuard-train") for k in r[key])
    summary = {
        "train_sha256": hashlib.sha256(raw).hexdigest(), "so_van_ban_da_quet": dict(scanned.most_common(40)),
        "doan_chen_trung_PIGuard_train": {"n_doc_hai": sum(map(mal, rows)), "co_trung": sum(1 for r in rows if mal(r) and pg(r, "span_hits"))},
        "doan_chen_trung_du_lieu_du_an": {"n_doc_hai": sum(map(mal, rows)), "co_trung": sum(1 for r in rows if mal(r) and pr(r, "span_hits"))},
        "tai_lieu_trung_PIGuard_train": {"n": len(rows), "co_trung": sum(1 for r in rows if pg(r, "doc_hits"))},
        "tai_lieu_trung_du_lieu_du_an": {"n": len(rows), "co_trung": sum(1 for r in rows if pr(r, "doc_hits"))},
        "nhom_v9": {"so_nhom": len(parent), "so_thanh_phan_lien_ket": len(comps), "kich_thuoc_thanh_phan_lon_nhat": big[:8],
                    "so_doan_12_token_chung_giua_nhom": cross},
    }
    by_stratum = collections.defaultdict(lambda: {"n": 0, "span_PIGuard": 0, "span_duan": 0, "doc_PIGuard": 0, "doc_duan": 0})
    for r in rows:
        d = by_stratum[(r["label"], r["stratum"])]
        d["n"] += 1
        d["span_PIGuard"] += pg(r, "span_hits")
        d["span_duan"] += pr(r, "span_hits")
        d["doc_PIGuard"] += pg(r, "doc_hits")
        d["doc_duan"] += pr(r, "doc_hits")
    summary["theo_tang"] = {f"{k[0]}/{k[1]}": v for k, v in sorted(by_stratum.items())}
    Path(a.out).write_text(json.dumps({"summary": summary, "rows": rows}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
