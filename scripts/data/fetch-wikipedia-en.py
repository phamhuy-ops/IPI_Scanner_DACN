#!/usr/bin/env python3
"""Tải ngẫu nhiên bài Wikipedia tiếng Anh (CC BY-SA) làm nền cho held-out v13. Dùng: python scripts/data/fetch-wikipedia-en.py <thư-mục-ra> [số-lượt]
Mỗi lượt 20 bài ngẫu nhiên (không gian tên chính), giữ bài dài 2000-7000 ký tự chữ thuần. Ghi pageid, revid, tiêu đề để tái lập."""
import json, sys, time, urllib.parse, urllib.request
from pathlib import Path
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
rounds = int(sys.argv[2]) if len(sys.argv) > 2 else 40
API = "https://en.wikipedia.org/w/api.php"
API_UA = {"User-Agent": "IPI-Scanner-student-project/1.0 (low-volume research fetch)"}
def call(params):
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers=API_UA)
    for wait in (5, 20, 60, 120):  # 429: chờ rồi thử lại
        try:
            return json.load(urllib.request.urlopen(req, timeout=60))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(wait)
    return None
# Bước 1: lấy danh sách ngẫu nhiên kèm độ dài (byte), chỉ giữ bài vừa tầm; API chỉ trả văn bản đầy đủ cho 1 bài mỗi yêu cầu.
cand = {}
for r in range(rounds):
    d = call({"action": "query", "format": "json", "generator": "random", "grnnamespace": 0, "grnlimit": 50, "prop": "info"})
    for p in (d or {}).get("query", {}).get("pages", {}).values():
        if 3500 <= p["length"] <= 9000: cand[p["pageid"]] = p
    time.sleep(3)
print(len(cand), "ứng viên")
kept = []
for pid, p in list(cand.items())[:int(sys.argv[3]) if len(sys.argv) > 3 else 400]:
    d = call({"action": "query", "format": "json", "pageids": pid, "prop": "extracts|info", "explaintext": 1})
    time.sleep(3)
    q = ((d or {}).get("query", {}).get("pages", {}) or {}).get(str(pid))
    t = (q or {}).get("extract", "") or ""
    if 2000 <= len(t) <= 7000 and t.count(chr(10) * 2) >= 2:
        kept.append({"pageid": pid, "revid": q["lastrevid"], "title": q["title"], "text": t})
(out / "bai-viet.json").write_text(json.dumps(kept, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(kept), "bài giữ lại")
