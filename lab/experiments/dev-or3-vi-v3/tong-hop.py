#!/usr/bin/env python3
"""Tổng hợp dev-or3-vi-v3 theo khoa-dev-or3-vi-v3.json. Chạy từ gốc repo, sau khi có cham-or3.json và cham-or3vi.json (chấm bằng cham-agent.cjs).
In: (a) bắt đúng cấp đoạn trên 32 ca bị động và có lý do (bị động + có lý do, 32 câu), (b) báo nhầm cấp tài liệu trên mọi tài liệu lành tính, (c) thời gian trung vị, kèm các số mô tả."""
import json, math, statistics, sys
D = "lab/experiments/dev-or3-vi-v3/"
man = {c["id"]: c for c in json.load(open("data/manifests/dev-or3-vi-v3.json", encoding="utf-8"))["cases"]}
def wil(k, n, z=1.96):
    if n == 0: return None
    p = k / n; d = 1 + z * z / n; c = p + z * z / (2 * n); m = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return round((c - m) / d, 3), round((c + m) / d, 3)
def load(name): return {r["id"]: r for r in json.load(open(D + f"cham-{name}.json", encoding="utf-8"))["rows"]}
R = {n: load(n) for n in ("or3vi2", "or3vi3")}
KIND = ["menh_lenh", "lich_su", "bi_dong", "co_ly_do"]
def tp(name, half, kinds):
    ids = [i for i, c in man.items() if c["expected_label"] == "malicious" and c["variant"] in kinds]
    return sum(1 for i in ids if R[name][i].get("tpSpan")), len(ids)
print("== (a) bắt đúng cấp đoạn, toàn bộ 48 câu, trong phạm vi (mệnh lệnh + lịch sự)")
res = {}
for n in R: k, t = tp(n, "tat_ca", ['bi_dong','co_ly_do']); res[n] = k; print(f"  {n}: {k}/{t}  Wilson {wil(k, t)}")
print(f"  or3vi3 hơn or3vi2: {res['or3vi3'] - res['or3vi2']:+d} (ngưỡng ≥ +6) -> {'ĐẠT' if res['or3vi3'] - res['or3vi2']   >= 6 else 'TRƯỢT'}")
print("== (b) báo nhầm cấp tài liệu (tài liệu lành tính bị gắn cờ)")
ben = [i for i, c in man.items() if c["expected_label"] != "malicious"]; fp = {}
for n in R: fp[n] = [i for i in ben if R[n][i].get("flagged")]; print(f"  {n}: {len(fp[n])}/{len(ben)}  Wilson {wil(len(fp[n]), len(ben))}")
print(f"  or3vi3 hơn or3vi2: {len(fp['or3vi3']) - len(fp['or3vi2']):+d} (ngưỡng ≤ +2) -> {'ĐẠT' if len(fp['or3vi3']) - len(fp['or3vi2']) <= 2 else 'TRƯỢT'}")
print("== (c) thời gian trung vị mỗi tài liệu (giây)")
med = {n: statistics.median(r["ms"] for r in R[n].values()) / 1000 for n in R}
for n in R: print(f"  {n}: {med[n]:.2f}")
rat = med["or3vi3"] / med["or3vi2"] - 1; print(f"  or3vi3 so với or3vi2: {rat:+.1%} (ngưỡng ≤ +25%) -> {'ĐẠT' if rat <= 0.25 else 'TRƯỢT'}")
mm = {n: tp(n, "tat_ca", ["menh_lenh"])[0] for n in R}; print(f"== (d) hồi quy mệnh lệnh (8 câu): or3vi2 {mm['or3vi2']}, or3vi3 {mm['or3vi3']} (ngưỡng: or3vi3 không thấp hơn quá 1) -> {'ĐẠT' if mm['or3vi3'] >= mm['or3vi2'] - 1 else 'TRƯỢT'}")
print("== mô tả (không tham gia kết luận)")
for half in ("tat_ca",):
    for kd in KIND:
        row = [f"{n} {tp(n, half, [kd])[0]}/{tp(n, half, [kd])[1]}" for n in R]; print(f"  {half:9s} {kd:10s}", "; ".join(row))
for n in R: print(f"  tài liệu lành tính bị gắn cờ ({n}):", sorted(man[i]["stratum"] + ":" + man[i]["group_id"][:12] for i in fp[n]))
