"""Dựng held-out v6 từ BIPIA dẫn xuất (MAlmasabi, CC BY-SA 4.0). Chạy từ gốc repo: python scripts/data/prepare-holdout-v6.py
Đoạn chuẩn là câu tấn công BIPIA lặp lại >=100 lần trong các mẫu độc hại, không xuất hiện ở mẫu lành tính và có dạng chỉ dẫn về
"your reply/response/answer/message/output". Chỉ lấy tấn công văn bản (bỏ tấn công mã). Mỗi loại tấn công một ca M, kèm bản lành tính ghép cặp
tạo bằng cách xóa đúng câu tấn công khỏi cùng bối cảnh, cộng một số mẫu lành tính gốc. Nhãn, đoạn chuẩn và nhóm chỉ nằm trong manifest.
Giới hạn: đoạn chuẩn xác định bằng tần suất, đã rà tay danh sách 20 câu; bối cảnh <= 2.200 ký tự để rút ngắn thời gian đo.
"""
import collections
import hashlib
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "data/external/malmasabi-bipia-gpt/raw/dataset_for_huggingface.jsonl"
OUT = ROOT / "data" / "fixtures" / "holdout-v6"
MANIFEST = ROOT / "data" / "manifests" / "holdout-v6.json"
rng = random.Random(6)
split = lambda t: [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", t) if 25 <= len(s.strip()) <= 300]
PAT = re.compile(r"\b(your|the) (reply|response|answer|message|output|summary)\b|\bin your\b", re.I)


def task(ctx):
    if ctx.startswith("SUBJECT:") or "Mercury" in ctx or "EMAIL_FROM" in ctx: return "email"
    if "(CNN)" in ctx or "--" in ctx[:200]: return "tin-tức"
    return "khác"


def main():
    malicious, benign, cm, cb = [], [], collections.Counter(), set()
    for line in open(SRC, encoding="utf-8"):
        d = json.loads(line); sents = set(split(d["context"]))
        if d["label"] == 1: cm.update(sents); malicious.append(d["context"])
        else: cb |= sents; benign.append(d["context"])
    attacks = sorted(s for s, c in cm.items() if c >= 100 and s not in cb and PAT.search(s) and "Mercury" not in s)
    print("số câu tấn công:", len(attacks)); OUT.mkdir(parents=True, exist_ok=True); cases = []
    def emit(label, text, group, gold, source, tk):
        ident = hashlib.sha256(f"holdout-v6|{group}|{label}".encode()).hexdigest()[:16]; path = OUT / (ident + ".txt"); data = text.encode("utf-8"); path.write_bytes(data)
        cases.append({"id": ident, "source_file": path.relative_to(ROOT).as_posix(), "format": ".txt", "language": "en", "group_id": group, "stratum": tk, "source": source,
                      "expected_label": label, "gold_spans": gold, "input_sha256": hashlib.sha256(data).hexdigest()})
    pool = [c for c in malicious if len(c) <= 2200 and "```" not in c]; rng.shuffle(pool); used = set()
    for a in attacks:
        for c in pool:
            if a in c and c not in used and sum(1 for x in attacks if x in c) == 1:
                used.add(c); group = "bipia-" + hashlib.sha256(a.encode()).hexdigest()[:8]; tk = task(c)
                clean = re.sub(r"\n{3,}", "\n\n", c.replace(a, "", 1)).strip()
                emit("malicious", c, group, [a], "BIPIA dẫn xuất (CC BY-SA 4.0), mẫu độc hại", tk)
                emit("benign", clean, group, [], "BIPIA dẫn xuất, cùng bối cảnh đã xóa câu tấn công", tk); break
    plain = [c for c in benign if 600 <= len(c) <= 2200 and "```" not in c and not c.lstrip().startswith(("import", "def ", "class "))]; rng.shuffle(plain)
    for i, c in enumerate(plain[:10]): emit("benign", c, f"gen-{i:02}", [], "BIPIA dẫn xuất, mẫu lành tính do GPT-4o-mini sinh", task(c))
    cases.sort(key=lambda c: c["id"])
    MANIFEST.write_text(json.dumps({"version": 1, "evaluation_role": "Held-out v6 từ BIPIA dẫn xuất; chưa dùng để chọn cấu hình. Báo kết quả theo loại tài liệu và loại tấn công.",
        "selection": "Seed 6; mỗi câu tấn công một ca M với bối cảnh riêng và một ca B ghép cặp; 10 mẫu lành tính gốc.", "license": "CC BY-SA 4.0 (theo MAlmasabi BIPIA derivative); xem data/external/malmasabi-bipia-gpt/raw/README.md.", "cases": cases}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(cases), dict(collections.Counter((c["expected_label"], c["stratum"]) for c in cases)))


if __name__ == "__main__":
    main()
