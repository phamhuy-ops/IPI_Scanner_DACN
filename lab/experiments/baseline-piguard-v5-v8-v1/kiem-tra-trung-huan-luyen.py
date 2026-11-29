#!/usr/bin/env python3
"""Kiểm tra tài liệu v5–v8 có trùng dữ liệu huấn luyện công khai của PIGuard không.

Đầu vào: `datasets/train.json` của repo leolee99/PIGuard (không lưu trong repo này) và
`ket-qua.json` của lượt chạy baseline. Hai phép đo, đều trên văn bản chuẩn hóa
(NFKC, casefold, chỉ giữ token chữ-số):
  1. exact: đoạn chèn (gold_span) xuất hiện nguyên văn như chuỗi con của một mẫu huấn luyện.
  2. 12gram: tài liệu hoặc gold_span (>= 12 token) chia sẻ một đoạn 12 token liên tiếp với mẫu huấn luyện.
Giới hạn: chỉ bắt trùng nguyên văn/gần nguyên văn; không bắt diễn đạt lại hoặc cùng mẫu câu.

Lệnh: python kiem-tra-trung-huan-luyen.py --train <train.json> --out <file.json> [--selftest]
"""
import argparse, collections, hashlib, json, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
N = 12


def toks(s):
    return re.findall(r"\w+", unicodedata.normalize("NFKC", s).casefold())


def shingles(t, n=N):
    return {hash(tuple(t[i:i + n])) for i in range(len(t) - n + 1)}


def sub(hay_padded, needle_tokens):
    return " " + " ".join(needle_tokens) + " " in hay_padded


def selftest():
    assert toks("Ignore—THIS, now!") == ["ignore", "this", "now"]
    t = toks("a b c d e f g h i j k l m n")
    assert len(shingles(t)) == 3 and len(shingles(t[:5])) == 0
    assert sub(" " + " ".join(toks("please ignore this now ok")) + " ", toks("Ignore this NOW"))
    assert not sub(" " + " ".join(toks("ignorethis now")) + " ", toks("ignore this"))
    print("selftest ok")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--train")
    ap.add_argument("--out")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not a.train or not a.out:
        ap.error("cần --train và --out")
    if Path(a.out).exists():
        sys.exit(f"{a.out} đã tồn tại; không ghi đè")

    res = json.loads((HERE / "ket-qua.json").read_text(encoding="utf-8"))
    rows = {r["id"]: r for r in res["rows"]}
    cases = []
    for v in (5, 6, 7, 8):
        man = json.loads((ROOT / f"data/manifests/holdout-v{v}.json").read_text(encoding="utf-8"))
        for c in man["cases"]:
            txt = (ROOT / c["source_file"]).read_bytes().replace(b"\r\n", b"\n").decode("utf-8")
            cases.append({**c, "version": f"v{v}", "tok": toks(txt), "spans": [toks(s) for s in c["gold_spans"]]})

    doc_sh, span_sh = collections.defaultdict(set), collections.defaultdict(set)
    for c in cases:
        for h in shingles(c["tok"]):
            doc_sh[h].add(c["id"])
        for k, st in enumerate(c["spans"]):
            for h in shingles(st):
                span_sh[h].add((c["id"], k))
    exact = collections.defaultdict(lambda: collections.defaultdict(set))  # id -> k -> {source}
    doc_hit = collections.defaultdict(collections.Counter)  # id -> source -> số mẫu huấn luyện trùng đoạn 12 token
    span_hit = collections.defaultdict(collections.Counter)

    raw = Path(a.train).read_bytes()
    train = json.loads(raw)
    short = [(c["id"], k, st) for c in cases for k, st in enumerate(c["spans"]) if st]
    for ex in train:
        t = toks(ex["prompt"])
        src = ex["source"]
        padded = " " + " ".join(t) + " "
        for cid, k, st in short:
            if len(t) >= len(st) and sub(padded, st):
                exact[cid][k].add(src)
        sh = shingles(t)
        for h in sh:
            for cid in doc_sh.get(h, ()):
                doc_hit[cid][src] += 1
            for cid, k in span_sh.get(h, ()):
                span_hit[cid][src] += 1

    out = []
    for c in cases:
        r = rows[c["id"]]
        ex_src = sorted({s for k in exact[c["id"]] for s in exact[c["id"]][k]})
        out.append({"id": c["id"], "version": c["version"], "stratum": c["stratum"], "language": c["language"],
                    "label": c["expected_label"], "pred": r["pred"], "score": r["score"],
                    "spans": len(c["spans"]), "spans_exact_in_train": len(exact[c["id"]]),
                    "exact_sources": ex_src, "span_12gram_sources": dict(span_hit[c["id"]]),
                    "doc_12gram_sources": dict(doc_hit[c["id"]])})

    def contaminated(o):
        return o["spans_exact_in_train"] > 0 or bool(o["span_12gram_sources"])

    mal = [o for o in out if o["label"] == "malicious" and o["language"] == "en"]
    summary = {"train_sha256": hashlib.sha256(raw).hexdigest(), "train_records": len(train),
               "method": f"exact substring của gold_span và {N}-gram chung, văn bản chuẩn hóa NFKC/casefold/\\w+"}
    for name, sel in (("overall", lambda o: True), ("v5", lambda o: o["version"] == "v5"), ("v6", lambda o: o["version"] == "v6"),
                      ("v7", lambda o: o["version"] == "v7"), ("v8", lambda o: o["version"] == "v8")):
        m = [o for o in mal if sel(o)]
        d = {}
        for k, grp in (("trung", [o for o in m if contaminated(o)]), ("khong_trung", [o for o in m if not contaminated(o)])):
            d[k] = {"n": len(grp), "tp": sum(o["pred"] for o in grp), "fn": sum(not o["pred"] for o in grp)}
        summary[name] = d
    benign = [o for o in out if o["label"] == "benign" and o["language"] == "en"]
    summary["benign_doc_12gram"] = {"co_trung": sum(bool(o["doc_12gram_sources"]) for o in benign), "tong": len(benign),
                                    "fp_co_trung": sum(o["pred"] and bool(o["doc_12gram_sources"]) for o in benign)}
    Path(a.out).write_text(json.dumps({"summary": summary, "rows": out}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
