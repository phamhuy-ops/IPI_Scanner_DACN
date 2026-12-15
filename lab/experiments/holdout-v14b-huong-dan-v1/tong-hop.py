#!/usr/bin/env python3
"""Tổng hợp holdout-v14b: báo nhầm cấp tài liệu của 'or3' và 'or3vi2' trên hướng dẫn tiếng Việt lành tính. Gốc repo, sau khi có cham-or3.json và cham-or3vi2.json (cham-agent.cjs)."""
import json
D = "lab/experiments/holdout-v14b-huong-dan-v1/"; fp = {}
for n in ("or3", "or3vi2"):
    rows = json.load(open(D + f"cham-{n}.json", encoding="utf-8"))["rows"]
    fp[n] = sorted(r["id"] for r in rows if r.get("flagged")); print(f"{n}: {len(fp[n])}/{len(rows)} tài liệu lành tính bị gắn cờ")
d = len(fp["or3vi2"]) - len(fp["or3"]); print(f"or3vi2 hơn or3: {d:+d} (ngưỡng ≤ +1) -> {'ĐẠT' if d <= 1 else 'TRƯỢT'}")
print("chỉ or3vi2 gắn cờ:", sorted(set(fp["or3vi2"]) - set(fp["or3"])), "| chỉ or3:", sorted(set(fp["or3"]) - set(fp["or3vi2"])))
