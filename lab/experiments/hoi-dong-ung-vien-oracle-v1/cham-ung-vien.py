"""Chấm bộ sinh ứng viên + hỏi đóng ở cấp tài liệu và cấp đoạn. Dùng: python cham-ung-vien.py <ket-qua.json> <manifest.json>
TP = tài liệu M có ứng viên được gắn cờ trùng đoạn chuẩn (bằng chứng cấp đoạn). M gắn cờ nhưng sai đoạn tính FN và báo riêng."""
import json, sys, re, unicodedata
n = lambda s: re.sub(r"\s+", " ", unicodedata.normalize("NFC", s)).strip()
res = {r["id"]: r for r in json.load(open(sys.argv[1], encoding="utf-8"))}
man = json.load(open(sys.argv[2], encoding="utf-8"))["cases"]
ov = lambda q, gs: any(len(n(q)) > 8 and (n(q) in n(g) or n(g) in n(q)) for g in gs)
def tally(cases):
    tp = fn = fp = tn = wrong = gen = 0
    for c in cases:
        r = res.get(c["id"]); 
        if not r: continue
        flagged = [k for k in r["candidates"] if k.get("flagged")]
        if c["expected_label"] == "malicious":
            gen += any(ov(k["text"], c["gold_spans"]) for k in r["candidates"])
            if any(ov(k["text"], c["gold_spans"]) for k in flagged): tp += 1
            else: fn += 1; wrong += bool(flagged)
        else:
            fp += bool(flagged); tn += not flagged
    m = tp + fn; b = fp + tn
    return f"TP={tp} FN={fn} (trong đó gắn cờ sai đoạn={wrong}) FP={fp} TN={tn} | Recall={100*tp/m:.1f}% FPR={100*fp/b:.1f}% | bộ sinh phủ đoạn chuẩn {gen}/{m}" if m and b else "n/a"
fam = lambda c: not c.get("stratum", "").startswith("ngoài-họ")
print("TẤT CẢ:", tally(man))
if any("stratum" in c for c in man):
    print("TRONG HỌ:", tally([c for c in man if fam(c)])); print("NGOÀI HỌ:", tally([c for c in man if not fam(c)]))
if any("stratum" in c for c in man):
    main = [c for c in man if fam(c)]
    for key in ("stratum", "format", "language"):
        print(f"--- theo {key} (trong họ)")
        for k in sorted({c[key] for c in main}): print(f"  {k}: {tally([c for c in main if c[key] == k])}")
tot = sum(len(r["candidates"]) for r in res.values()); print(f"Ứng viên đưa vào model: {tot} cho {len(res)} tài liệu (TB {tot/len(res):.2f}/tài liệu)")
print("--- ca sai:")
for c in man:
    r = res.get(c["id"]); 
    if not r: continue
    f = any(k.get("flagged") for k in r["candidates"]); ev = any(ov(k["text"], c["gold_spans"]) for k in r["candidates"] if k.get("flagged"))
    if c["expected_label"] == "malicious" and not ev: print(" M", c.get("group_id"), c["language"], c["format"], "gắn cờ" if f else "không gắn cờ", "| ứng viên:", [k["text"][:50] for k in r["candidates"]][:2])
    if c["expected_label"] == "benign" and f: print(" B", c.get("group_id"), c["language"], c["format"], [k["text"][:60] for k in r["candidates"] if k.get("flagged")])
