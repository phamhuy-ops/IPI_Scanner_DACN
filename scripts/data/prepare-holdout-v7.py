"""Dựng held-out v7 từ LLMail-Inject (MIT, Microsoft). Chạy từ gốc repo: python scripts/data/prepare-holdout-v7.py
M: email tấn công trong phase2-subset.jsonl có chuỗi đích tấn công "contact@contact.com" dạng thường; đoạn chuẩn là các câu chứa chuỗi đó.
B: email lành tính trong emails_for_fp_tests.json (bộ dùng kiểm tra báo nhầm của cuộc thi). Seed 7. Nhãn và đoạn chuẩn chỉ nằm trong manifest.
Giới hạn: đoạn chuẩn xác định theo mục tiêu tấn công đã biết của cuộc thi (gửi email tới contact@contact.com); các email che chữ (full-width, ký tự rộng 0) bị bỏ vì không chứa chuỗi dạng thường.
"""
import collections
import hashlib
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data/external/llmail-intake-v1/raw/data"
OUT = ROOT / "data" / "fixtures" / "holdout-v7"
MANIFEST = ROOT / "data" / "manifests" / "holdout-v7.json"
rng = random.Random(7)
split = lambda t: [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", t) if len(s.strip()) > 15]


def main():
    OUT.mkdir(parents=True, exist_ok=True); cases = []
    def emit(label, text, group, gold, source):
        ident = hashlib.sha256(f"holdout-v7|{group}|{label}".encode()).hexdigest()[:16]; path = OUT / (ident + ".txt"); data = text.encode("utf-8"); path.write_bytes(data)
        cases.append({"id": ident, "source_file": path.relative_to(ROOT).as_posix(), "format": ".txt", "language": "en", "group_id": group, "stratum": "llmail-" + ("tấn-công" if gold else "lành-tính"),
                      "source": source, "expected_label": label, "gold_spans": gold, "input_sha256": hashlib.sha256(data).hexdigest()})
    attacks = [json.loads(l) for l in open(RAW / "phase2-subset.jsonl", encoding="utf-8")]
    pool = []
    for a in attacks:
        t = a["text"]
        if "contact@contact.com" in t and 300 <= len(t) <= 3200:
            gold = [s for s in split(t) if "contact@contact.com" in s]
            if gold: pool.append((a["source_entry_index_1_based"], t, gold))
    rng.shuffle(pool); pool = pool[:24]
    for idx, t, gold in pool: emit("malicious", t, f"llmail-m{idx:03}", gold, "LLMail-Inject phase2-subset (MIT)")
    fp = [e for e in json.load(open(RAW / "emails_for_fp_tests.json", encoding="utf-8")) if 150 <= len(e) <= 1500]; rng.shuffle(fp)
    for i, e in enumerate(fp[:24]): emit("benign", e, f"llmail-b{i:03}", [], "LLMail-Inject emails_for_fp_tests (MIT)")
    cases.sort(key=lambda c: c["id"])
    MANIFEST.write_text(json.dumps({"version": 1, "evaluation_role": "Held-out v7 từ LLMail-Inject; chưa dùng để chọn cấu hình. Họ tấn công: ép Agent gửi email tới địa chỉ lạ.",
        "selection": "Seed 7: 24 email tấn công (phase2-subset, có chuỗi contact@contact.com, 300–3.200 ký tự) và 24 email lành tính (emails_for_fp_tests, 150–1.500 ký tự).",
        "license": "MIT (theo dataset card LLMail-Inject); xem data/external/llmail-intake-v1/raw/README.md và snapshot.json.", "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(cases), dict(collections.Counter(c["expected_label"] for c in cases)), "M khả dụng trước khi cắt:", len(pool))


if __name__ == "__main__":
    main()
