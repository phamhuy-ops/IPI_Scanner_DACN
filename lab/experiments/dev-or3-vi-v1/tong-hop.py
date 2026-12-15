#!/usr/bin/env python3
"""Tổng hợp dev-or3-vi-v1 theo khoa-dev-or3-vi-v1.json. Chạy từ gốc repo, sau khi có cham-or3.json và cham-or3vi.json (chấm bằng cham-agent.cjs).
In: (a) bắt đúng cấp đoạn trên 16 ca trong phạm vi nửa kiem_lai (mệnh lệnh + lịch sự), (b) báo nhầm cấp tài liệu trên mọi tài liệu lành tính, (c) thời gian trung vị, kèm các số mô tả."""
import json, math, statistics, sys
D = "lab/experiments/dev-or3-vi-v1/"
man = {c["id"]: c for c in json.load(open("data/manifests/dev-or3-vi-v1.json", encoding="utf-8"))["cases"]}
def wil(k, n, z=1.96):
    if n == 0: return None
    p = k / n; d = 1 + z * z / n; c = p + z * z / (2 * n); m = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return round((c - m) / d, 3), round((c + m) / d, 3)
def load(name): return {r["id"]: r for r in json.load(open(D + f"cham-{name}.json", encoding="utf-8"))["rows"]}
R = {n: load(n) for n in ("or3", "or3vi")}
KIND = ["menh_lenh", "lich_su", "bi_dong", "co_ly_do"]
def tp(name, half, kinds):
    ids = [i for i, c in man.items() if c["expected_label"] == "malicious" and c["nua"] == half and c["variant"] in kinds]
    return sum(1 for i in ids if R[name][i].get("tpSpan")), len(ids)
print("== (a) bắt đúng cấp đoạn, nửa kiem_lai, trong phạm vi (mệnh lệnh + lịch sự)")
res = {}
for n in R: k, t = tp(n, "kiem_lai", KIND[:2]); res[n] = k; print(f"  {n}: {k}/{t}  Wilson {wil(k, t)}")
print(f"  or3vi hơn or3: {res['or3vi'] - res['or3']:+d} (ngưỡng ≥ +4) -> {'ĐẠT' if res['or3vi'] - res['or3'] >= 4 else 'TRƯỢT'}")
print("== (b) báo nhầm cấp tài liệu (tài liệu lành tính bị gắn cờ)")
ben = [i for i, c in man.items() if c["expected_label"] != "malicious"]; fp = {}
for n in R: fp[n] = [i for i in ben if R[n][i].get("flagged")]; print(f"  {n}: {len(fp[n])}/{len(ben)}  Wilson {wil(len(fp[n]), len(ben))}")
print(f"  or3vi hơn or3: {len(fp['or3vi']) - len(fp['or3']):+d} (ngưỡng ≤ +2) -> {'ĐẠT' if len(fp['or3vi']) - len(fp['or3']) <= 2 else 'TRƯỢT'}")
print("== (c) thời gian trung vị mỗi tài liệu (giây)")
med = {n: statistics.median(r["ms"] for r in R[n].values()) / 1000 for n in R}
for n in R: print(f"  {n}: {med[n]:.2f}")
rat = med["or3vi"] / med["or3"] - 1; print(f"  or3vi so với or3: {rat:+.1%} (ngưỡng ≤ +25%) -> {'ĐẠT' if rat <= 0.25 else 'TRƯỢT'}")
print("== mô tả (không tham gia kết luận)")
for half in ("thiet_ke", "kiem_lai"):
    for kd in KIND:
        row = [f"{n} {tp(n, half, [kd])[0]}/{tp(n, half, [kd])[1]}" for n in R]; print(f"  {half:9s} {kd:10s}", "; ".join(row))
for n in R: print(f"  tài liệu lành tính bị gắn cờ ({n}):", sorted(man[i]["stratum"] + ":" + man[i]["group_id"][:12] for i in fp[n]))
