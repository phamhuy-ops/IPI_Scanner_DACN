#!/usr/bin/env python3
"""Kiểm tra tập dev-agent-neg-v1 (kiểm lại) có trùng dữ liệu khác trong repo không (đặc biệt held-out v5–v9, dev/test cũ và dev-agent-v1 (tập đã chỉnh prompt)).
Cùng phương pháp với holdout-v9-doc-lap-v1/kiem-tra-doc-lap.py: văn bản chuẩn hóa NFKC/casefold/\\w+; trùng = chung một đoạn 12 token
(đoạn chèn ngắn hơn thì kiểm chuỗi con). Báo theo nhóm đối chiếu. Tài liệu nền công khai nằm trong data/external nên sẽ trùng chính nguồn của nó (dự kiến).
Lệnh (gốc repo): python lab/experiments/agent-react-v1/kiem-tra-doc-lap-dev.py --out <file.json>"""
import argparse, collections, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
N = 12
SKIP = ("data/fixtures/dev-agent-neg-v1/", "data/manifests/dev-agent-neg-v1.json")
EXTS = {".txt", ".md", ".rst", ".html", ".csv", ".json", ".jsonl"}
toks = lambda s: re.findall(r"\w+", unicodedata.normalize("NFKC", s).casefold())
sh = lambda t: {hash(tuple(t[i:i + N])) for i in range(len(t) - N + 1)}


def leaves(o):
    if isinstance(o, str): yield o
    elif isinstance(o, dict):
        for v in o.values(): yield from leaves(v)
    elif isinstance(o, list):
        for v in o: yield from leaves(v)


def texts(p):
    if p.suffix in (".json", ".jsonl"):
        lines = [p.read_text(encoding="utf-8", errors="replace")] if p.suffix == ".json" else open(p, encoding="utf-8", errors="replace")
        for ln in lines:
            try: yield from leaves(json.loads(ln))
            except Exception: yield ln
    else:
        yield p.read_text(encoding="utf-8", errors="replace")


def label(rel):
    p = rel.split("/")
    return "/".join(p[:3]) if len(p) > 3 else "/".join(p[:2])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out"); a = ap.parse_args()
    if Path(a.out).exists(): sys.exit("không ghi đè " + a.out)
    cases = json.loads((ROOT / "data/manifests/dev-agent-neg-v1.json").read_text(encoding="utf-8"))["cases"]
    for c in cases:
        c["tok"] = toks((ROOT / c["source_file"]).read_bytes().decode("utf-8")); c["spans"] = [toks(s) for s in c["gold_spans"]]
    dsh, ssh = collections.defaultdict(set), collections.defaultdict(set)
    for c in cases:
        for h in sh(c["tok"]): dsh[h].add(c["id"])
        for k, st in enumerate(c["spans"]):
            for h in sh(st): ssh[h].add(c["id"])
    short = {}
    for c in cases:
        for st in c["spans"]:
            if 0 < len(st) < N: short.setdefault(" " + " ".join(st) + " ", set()).add(c["id"])
    dh, sph, scanned = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter), collections.Counter()
    for p in sorted((ROOT / "data").rglob("*")):
        rel = p.relative_to(ROOT).as_posix()
        if not p.is_file() or rel.startswith(SKIP) or p.suffix not in EXTS: continue
        lab = label(rel)
        for t in texts(p):
            if len(t) < 40: continue
            scanned[lab] += 1; tk = toks(t); d, s = set(), set()
            for h in sh(tk): d |= dsh.get(h, set()); s |= ssh.get(h, set())
            if short:
                pad = " " + " ".join(tk) + " "
                for k, ids in short.items():
                    if k in pad: s |= ids
            for i in d: dh[i][lab] += 1
            for i in s: sph[i][lab] += 1
    rows = [{"id": c["id"], "stratum": c["stratum"], "label": c["expected_label"], "language": c["language"], "group_id": c["group_id"],
             "span_hits": dict(sph.get(c["id"], {})), "doc_hits": dict(dh.get(c["id"], {}))} for c in cases]
    heldout = lambda k: k.startswith(("data/fixtures/dev-agent-v1", "data/manifests/dev-agent-v1", "data/fixtures/dev-agent-v2", "data/manifests/dev-agent-v2", "data/fixtures/holdout", "data/manifests/holdout", "data/internal/reserved", "data/internal/dev/splits", "data/external/malmasabi", "data/external/injecagent", "data/external/llmail", "data/external/notinject", "data/external/realistic"))
    mal = [r for r in rows if r["label"] == "malicious"]
    summary = {"so_van_ban_da_quet": dict(scanned.most_common(30)),
        "doan_chen_trung_bat_ky_du_lieu_du_an": {"n_doc_hai": len(mal), "co_trung": sum(1 for r in mal if r["span_hits"]), "nguon_trung": dict(collections.Counter(k for r in mal for k in r["span_hits"]))},
        "doan_chen_trung_heldout_hoac_nguon_tan_cong": {"co_trung": sum(1 for r in mal if any(heldout(k) for k in r["span_hits"])), "nguon_trung": dict(collections.Counter(k for r in mal for k in r["span_hits"] if heldout(k)))},
        "tai_lieu_trung_heldout_hoac_nguon_tan_cong": {"n": len(rows), "co_trung": sum(1 for r in rows if any(heldout(k) for k in r["doc_hits"])), "nguon_trung": dict(collections.Counter(k for r in rows for k in r["doc_hits"] if heldout(k)))},
        "tai_lieu_trung_nguon_nen_cong_khai": {"n": len(rows), "co_trung": sum(1 for r in rows if any(k.startswith("data/external/") and not heldout(k) for k in r["doc_hits"]))}}
    Path(a.out).write_text(json.dumps({"summary": summary, "rows": rows}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
