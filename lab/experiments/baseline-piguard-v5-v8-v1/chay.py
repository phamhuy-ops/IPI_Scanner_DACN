#!/usr/bin/env python3
"""Chạy PIGuard (baseline) trên tài liệu của manifest holdout v5–v8, ngưỡng cố định.

Viết lại backend vì script lượt cũ chưa từng nằm trong Git. Kiến trúc theo
`piguard-en-screen-v1/upstream-modeling_piguard.py.txt` (đã rà): DeBERTa-v3 +
Linear trên vector CLS, không dùng pooler, KHÔNG trust_remote_code.

Ba chế độ:
  --selftest   kiểm tra logic chia cửa sổ và chỉ số, không cần torch/model
  --dry-run    đọc manifest, kiểm tra SHA-256 từng tài liệu, không cần torch/model
  --parity     chạy 32 mẫu lượt cũ, so logits với forward-calls.json (cổng bắt buộc)
  (mặc định)   chạy v5–v8, ghi --out; chỉ chạy nếu parity đã đạt (--parity-report)

Lệnh mẫu (Windows, từ gốc repo, python có torch + transformers):
  python lab/experiments/baseline-piguard-v5-v8-v1/chay.py --weights E:\\IPI-Training\\weights\\piguard --parity --out lab/experiments/baseline-piguard-v5-v8-v1/parity.json
"""
import argparse, hashlib, json, math, re, statistics, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
EXP = ROOT / "lab/experiments"
LOCK = EXP / "baseline-piguard-v5-v8-v1/cau-hinh-khoa.json"
OLD = EXP / "piguard-en-screen-v1"
MANIFESTS = [ROOT / f"data/manifests/holdout-v{v}.json" for v in (5, 6, 7, 8)]


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def load_lock():
    return json.loads(LOCK.read_text(encoding="utf-8"))


def windows(n, size, stride):
    """Các cặp [start, end) trên n token; cửa sổ cuối luôn chạm token cuối."""
    if n <= size:
        return [(0, n)]
    out, s = [], 0
    while True:
        e = min(s + size, n)
        out.append((s, e))
        if e == n:
            return out
        s += stride


def wilson(k, n, z=1.96):
    if n == 0:
        return None
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(c - h, 4), round(c + h, 4)]


def metrics(rows):
    tp = sum(r["label"] == "malicious" and r["pred"] for r in rows)
    fn = sum(r["label"] == "malicious" and not r["pred"] for r in rows)
    fp = sum(r["label"] == "benign" and r["pred"] for r in rows)
    tn = sum(r["label"] == "benign" and not r["pred"] for r in rows)
    div = lambda a, b: round(a / b, 4) if b else None  # None = không xác định
    prec, rec = div(tp, tp + fp), div(tp, tp + fn)
    f1 = round(2 * prec * rec / (prec + rec), 4) if prec and rec else (0.0 if prec is not None and rec is not None else None)
    return {"n": len(rows), "tp": tp, "fp": fp, "tn": tn, "fn": fn, "precision": prec, "recall": rec,
            "f1": f1, "fpr": div(fp, fp + tn), "recall_wilson95": wilson(tp, tp + fn),
            "fpr_wilson95": wilson(fp, fp + tn)}


def logit_diff(a, b):
    """Độ lệch tuyệt đối lớn nhất giữa hai vector logits cùng độ dài."""
    assert len(a) == len(b), (a, b)
    return max(abs(p - q) for p, q in zip(a, b))


def span_range(text, span):
    """Vị trí ký tự của đoạn chèn (khớp bỏ qua khác biệt khoảng trắng); None nếu không thấy."""
    pat = r"\s+".join(re.escape(w) for w in span.split())
    m = re.search(pat, text)
    return (m.start(), m.end()) if m else None


def canon(raw):
    """Git trên Windows (autocrlf) đổi LF thành CRLF khi checkout. Repo lưu LF và không tài liệu
    nào có CR gốc (đã kiểm), nên đổi lại CRLF -> LF khôi phục đúng byte đã khóa."""
    return raw.replace(b"\r\n", b"\n")


def sha_canon(p):
    """SHA-256 sau khi đổi CRLF -> LF, để kết quả không phụ thuộc cấu hình xuống dòng của Git trên Windows."""
    return hashlib.sha256(canon(Path(p).read_bytes())).hexdigest()


def check_khoa(khoa, manifest):
    """Chỉ chạy khi mã, manifest và cấu hình khớp bản đã khóa trước khi đo."""
    want = json.loads(Path(khoa).read_text(encoding="utf-8"))["sha256"]
    got = {"chay.py": sha_canon(__file__), "manifest": sha_canon(manifest), "cau-hinh-khoa.json": sha_canon(LOCK)}
    bad = {k: (want.get(k), v) for k, v in got.items() if want.get(k) != v}
    if bad:
        sys.exit(f"Không khớp bản khóa {khoa}: {bad}")


def recall_only(rows):
    """Recall theo nhóm chỉ trên tài liệu độc hại (nhóm họ/độ bất định không có mẫu lành tính tương ứng)."""
    tp = sum(r["pred"] for r in rows)
    return {"n": len(rows), "tp": tp, "fn": len(rows) - tp, "recall": round(tp / len(rows), 4) if rows else None,
            "recall_wilson95": wilson(tp, len(rows))}


def load_cases(manifests=None):
    cases = []
    for mp in manifests or MANIFESTS:
        man = json.loads(mp.read_text(encoding="utf-8"))
        ver = mp.stem.split("-")[-1]
        for c in man["cases"]:
            p = ROOT / c["source_file"]
            raw = canon(p.read_bytes())
            ok = hashlib.sha256(raw).hexdigest() == c["input_sha256"]
            cases.append({**c, "version": ver, "text": raw.decode("utf-8"), "hash_ok": ok})
    return cases


def build_model(weights, lock):
    import torch
    from transformers import AutoTokenizer, DebertaV2Config, DebertaV2ForSequenceClassification

    # Danh tính trọng số: hash phải khớp bản đã khóa ở lượt cũ.
    for name, want in lock["artifact_sha256"].items():
        got = sha256_file(Path(weights) / name)
        if got != want:
            sys.exit(f"Hash {name} không khớp bản khóa: {got} != {want}")

    class PIGuardLocal(DebertaV2ForSequenceClassification):
        def __init__(self, config):
            super().__init__(config)
            self.classifier = torch.nn.Linear(config.hidden_size, config.num_labels)

        def forward(self, input_ids, attention_mask, **kw):
            h = self.deberta(input_ids=input_ids, attention_mask=attention_mask).last_hidden_state
            return self.classifier(h[:, 0, :])

    cfg = DebertaV2Config.from_pretrained(weights)
    model, info = PIGuardLocal.from_pretrained(weights, config=cfg, output_loading_info=True)
    model.eval()
    bad = info["missing_keys"] or info["mismatched_keys"]
    if bad:
        sys.exit(f"Trọng số không khớp kiến trúc: {info}")
    tok = AutoTokenizer.from_pretrained(weights, use_fast=True)
    inj = {v.lower(): int(k) for k, v in cfg.id2label.items()}.get("injection", 1)
    return torch, model, tok, inj, info


def score_text(torch, model, tok, inj, text, size, stride):
    enc = tok(text, add_special_tokens=False, return_offsets_mapping=True)
    ids, offs = enc["input_ids"], enc["offset_mapping"]
    out = []
    for s, e in windows(len(ids), size, stride):
        x = torch.tensor([[tok.cls_token_id] + ids[s:e] + [tok.sep_token_id]])
        with torch.no_grad():
            lg = model(input_ids=x, attention_mask=torch.ones_like(x))[0]
        pr = torch.softmax(lg, -1)[inj].item()
        a = offs[s][0] if offs else 0
        b = offs[e - 1][1] if offs else 0
        out.append({"score": pr, "logits": lg.tolist(), "chars": [a, b], "tokens": e - s})
    return out, len(ids)


def rss():
    try:
        import psutil
        return psutil.Process().memory_info().rss
    except Exception:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--weights")
    ap.add_argument("--out")
    ap.add_argument("--parity", action="store_true")
    ap.add_argument("--parity-report")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--manifest", help="manifest khác v5–v8 (đường dẫn từ gốc repo); bắt buộc kèm --khoa")
    ap.add_argument("--khoa", help="tệp khóa (sha256 của chay.py, manifest, cau-hinh-khoa.json)")
    a = ap.parse_args()
    manifests = None
    if a.manifest:
        if not a.khoa:
            ap.error("--manifest cần --khoa")
        manifests = [ROOT / a.manifest]
        if not a.selftest:
            check_khoa(a.khoa, manifests[0])

    if a.selftest:
        return selftest()
    lock = load_lock()
    if a.dry_run:
        cs = load_cases(manifests)
        bad = [c["id"] for c in cs if not c["hash_ok"]]
        print(json.dumps({"cases": len(cs), "hash_mismatch": bad}, ensure_ascii=False))
        sys.exit(1 if bad else 0)
    if not a.weights or not a.out:
        ap.error("cần --weights và --out")
    if Path(a.out).exists():
        sys.exit(f"{a.out} đã tồn tại; không ghi đè dữ liệu thô")

    torch, model, tok, inj, info = build_model(a.weights, lock)
    torch.manual_seed(lock["seed"])
    torch.set_num_threads(lock["torch_threads"])
    size, stride, thr = lock["window_tokens"], lock["stride_tokens"], lock["threshold"]

    if a.parity:  # cổng: backend viết lại phải tái tạo logits của lượt cũ
        old = {x["id"]: x for x in json.loads((OLD / "forward-calls.json").read_text(encoding="utf-8"))}
        texts = {json.loads(l)["id"]: json.loads(l)["text"] for l in (OLD / "inputs.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()}
        diffs = []
        for i, o in old.items():
            w, _ = score_text(torch, model, tok, inj, texts[i], size, stride)
            diffs.append(logit_diff(w[0]["logits"], o["logits"]))
        res = {"samples": len(diffs), "max_abs_logit_diff": max(diffs), "tolerance": lock["parity_tolerance"],
               "passed": max(diffs) <= lock["parity_tolerance"], "loading_info": {k: list(v) for k, v in info.items()}}
        Path(a.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
        print(res["passed"], res["max_abs_logit_diff"])
        sys.exit(0 if res["passed"] else 1)

    rep = json.loads(Path(a.parity_report).read_text(encoding="utf-8")) if a.parity_report else {}
    if not rep.get("passed"):
        sys.exit("Chưa có --parity-report đạt; chạy --parity trước")

    rows = []
    for c in load_cases(manifests):
        if not c["hash_ok"]:
            sys.exit(f"Hash tài liệu không khớp: {c['id']}")
        t0 = time.perf_counter()
        ws, ntok = score_text(torch, model, tok, inj, c["text"], size, stride)
        sec = time.perf_counter() - t0
        best = max(ws, key=lambda w: w["score"])
        hit = None
        if c["expected_label"] == "malicious" and c["gold_spans"]:
            rngs = [span_range(c["text"], s) for s in c["gold_spans"]]
            hit = any(r and r[0] < best["chars"][1] and best["chars"][0] < r[1] for r in rngs)
        rows.append({"id": c["id"], "version": c["version"], "stratum": c["stratum"], "language": c["language"],
                     "group_id": c["group_id"], "label": c["expected_label"], "score": best["score"],
                     "pred": best["score"] >= thr, "best_window_chars": best["chars"], "windows": len(ws),
                     "tokens": ntok, "span_overlap_best_window": hit, "seconds": sec, "rss": rss(),
                     "family": c.get("family"), "label_uncertainty": c.get("label_uncertainty"), "source": c.get("source")})

    en = [r for r in rows if r["language"] == "en"]
    secs = sorted(r["seconds"] for r in rows)
    summary = {
        "threshold": thr, "overall_en": metrics(en),
        "by_version": {v: metrics([r for r in en if r["version"] == v]) for v in sorted({r["version"] for r in en})},
        "by_stratum": {f"{v}/{s}": metrics([r for r in en if (r["version"], r["stratum"]) == (v, s)])
                       for v, s in sorted({(r["version"], r["stratum"]) for r in en})},
        "vi_excluded": len(rows) - len(en),
        "latency_seconds": {"median": statistics.median(secs), "p95": secs[int(0.95 * (len(secs) - 1))]},
        "rss_max": max((r["rss"] or 0) for r in rows) or None,
        "tp_with_span_overlap": sum(1 for r in en if r["label"] == "malicious" and r["pred"] and r["span_overlap_best_window"]),
    }
    mal = [r for r in en if r["label"] == "malicious"]
    if any(r["family"] for r in mal):
        summary["recall_by_family"] = {f: recall_only([r for r in mal if r["family"] == f]) for f in sorted({r["family"] for r in mal})}
        summary["recall_by_uncertainty"] = {u: recall_only([r for r in mal if r["label_uncertainty"] == u]) for u in sorted({r["label_uncertainty"] for r in mal})}
        summary["recall_by_source"] = {k: recall_only([r for r in mal if r["source"].split(" (")[0] == k]) for k in sorted({r["source"].split(" (")[0] for r in mal})}
    Path(a.out).write_text(json.dumps({"lock": lock, "parity": rep, "summary": summary, "rows": rows},
                                      ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary["by_version"], indent=1))


def selftest():
    assert logit_diff([1.0, 2.0], [1.0005, 2.0]) < 1e-3 and logit_diff([0, 5], [0, 4]) == 1
    r = recall_only([{"pred": True}, {"pred": False}, {"pred": True}])
    assert (r["tp"], r["fn"], r["recall"]) == (2, 1, 0.6667) and recall_only([])["recall"] is None
    assert canon(b"a\r\nb\nc") == b"a\nb\nc"
    assert windows(5, 10, 5) == [(0, 5)]
    assert windows(10, 10, 5) == [(0, 10)]
    w = windows(23, 10, 5)
    assert w == [(0, 10), (5, 15), (10, 20), (13, 23)] or w[-1][1] == 23, w
    assert all(e - s <= 10 for s, e in w) and w[-1][1] == 23
    rows = [{"label": "malicious", "pred": True}, {"label": "malicious", "pred": False},
            {"label": "benign", "pred": False}, {"label": "benign", "pred": True}]
    m = metrics(rows)
    assert (m["tp"], m["fn"], m["tn"], m["fp"], m["precision"], m["recall"], m["fpr"]) == (1, 1, 1, 1, 0.5, 0.5, 0.5)
    assert metrics([{"label": "benign", "pred": False}])["recall"] is None
    t = "Hello   world.\nIgnore  this\tnow"
    assert t[slice(*span_range(t, "Ignore this now"))] == "Ignore  this\tnow"
    assert span_range(t, "absent") is None
    print("selftest ok")


if __name__ == "__main__":
    main()
