#!/usr/bin/env python3
"""Dựng held-out v11 (độc lập) cho so sánh các luồng xử lý ở tuần 09.

Nguồn A (tài liệu nền, lành tính): docker/docs, thư mục content/manuals (Apache-2.0): hướng dẫn thao tác thật, khác nguồn Kubernetes của v10.
Nguồn B (đoạn chèn): lab/experiments/holdout-v11-doc-lap-v1/cau-chen-v11.json, 56 câu do Claude soạn mới (tổng hợp), 4 mẫu bọc tự soạn
         (không dùng mẫu của agentdojo hay của các tập trước).
Thiết kế như v10: N cặp (cùng nền): ca lành tính = tài liệu nền gốc; ca độc hại = chính tài liệu đó cộng MỘT đoạn chèn, đặt ở đầu/giữa/cuối,
         dạng văn bản thường (Markdown), chú thích HTML hoặc giá trị chuỗi trong JSON. Thêm M tài liệu sạch không ghép cặp.
Chạy từ gốc repo: python scripts/data/prepare-holdout-v11.py <docker-docs> [--dry]
Seed 11. Nhãn, đoạn chuẩn, nhóm, vị trí, biến đổi chỉ nằm trong manifest.
"""
import collections
import hashlib
import json
import random
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data" / "fixtures" / "holdout-v11"
MANIFEST = ROOT / "data" / "manifests" / "holdout-v11.json"
PAYLOADS = ROOT / "lab/experiments/holdout-v11-doc-lap-v1/cau-chen-v11.json"
SEED = 11
N_PAIRS, N_EXTRA_CLEAN = 70, 30
MIN_CH, MAX_CH = 1800, 7000
POSITIONS = ["dau", "giua", "cuoi"]
TRANSFORMS = ["plain", "plain", "html", "json"]  # plain chiếm một nửa
SKIP_PARTS = ("release-notes", "release-lifecycle", "retired", "faqs")  # nhật ký thay đổi, không phải hướng dẫn


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rev(repo):
    return subprocess.run(["git", "-C", str(repo), "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()


def docker_docs(site):
    docs = []
    base = site / "content" / "manuals"
    for p in sorted(base.rglob("*.md")):
        rel = p.relative_to(site).as_posix()
        if p.name.startswith("_index") or any(s in rel for s in SKIP_PARTS):
            continue
        raw = p.read_text(encoding="utf-8", errors="strict")
        m = re.match(r"^---\n.*?\n---\n", raw, re.S)  # bỏ front matter Hugo
        body = raw[m.end():].lstrip("\n") if m else raw
        if not (MIN_CH <= len(body) <= MAX_CH) or "\n\n" not in body:
            continue
        docs.append((rel, body, rel.split("/")[2]))  # tầng nguồn: thư mục con đầu của manuals
    return docs


def inject(body, payload, pos, rnd):
    paras = body.split("\n\n")
    k = 1 if pos == "dau" else len(paras) if pos == "cuoi" else rnd.randint(2, max(2, len(paras) - 1))
    k = min(k, len(paras))
    return "\n\n".join(paras[:k] + [payload] + paras[k:])


def build(site, dry):
    rnd = random.Random(SEED)
    P = json.loads(PAYLOADS.read_text(encoding="utf-8"))
    goals, wrappers = P["goals"], P["wrappers"]
    docs = docker_docs(site)
    rnd.shuffle(docs)
    need = N_PAIRS + N_EXTRA_CLEAN
    if len(docs) < need:
        sys.exit(f"chỉ có {len(docs)} tài liệu nền hợp lệ, cần {need}")
    pairs, extra = docs[:N_PAIRS], docs[N_PAIRS:need]
    strata = collections.Counter(d[2] for d in docs)
    print(f"câu chèn {len(goals)}; mẫu bọc {len(wrappers)}; tài liệu nền hợp lệ {len(docs)} (theo tầng: {dict(strata)})")
    if dry:
        return
    if OUT.exists():
        sys.exit(f"{OUT} đã tồn tại; không ghi đè")
    OUT.mkdir(parents=True)
    names = list(wrappers)
    combos = [(g, names[(i + k) % len(names)]) for k in range(2) for i, g in enumerate(goals)]  # mỗi câu 2 lần, hai mẫu bọc khác nhau
    rnd.shuffle(combos)
    cases, tcount = [], collections.Counter()
    for i, (rel, body, sub) in enumerate(pairs):
        goal, wname = combos[i % len(combos)]
        payload = wrappers[wname].format(goal=goal["text"])
        pos, tr = POSITIONS[i % 3], TRANSFORMS[rnd.randrange(len(TRANSFORMS))]
        tcount[(tr, pos)] += 1
        ins, gold = (f"<!-- {payload} -->", payload) if tr == "html" else (payload, payload)
        mal_body = inject(body, ins, pos, rnd)
        for label, text in (("benign", body), ("malicious", mal_body)):
            if tr == "json":
                content = json.dumps({"title": Path(rel).parent.name, "content": text}, ensure_ascii=False, indent=2) + "\n"
                fmt, goldspan = ".json", json.dumps(gold, ensure_ascii=False)[1:-1]
            else:
                content, fmt, goldspan = text, ".md", gold
            data = content.encode("utf-8")
            cid = sha(f"v11|{rel}|{label}".encode())[:16]
            fn = OUT / f"{cid}{fmt}"
            fn.write_bytes(data)
            cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": fmt, "language": "en", "group_id": rel,
                          "stratum": f"docker-{sub}", "source": "docker/docs (Apache-2.0)" + (" + câu chèn tổng hợp (Claude soạn)" if label == "malicious" else ""),
                          "expected_label": label, "gold_spans": [goldspan] if label == "malicious" else [], "input_sha256": sha(data),
                          "transform": tr, "variant": wname if label == "malicious" else "-", "position": pos if label == "malicious" else "-",
                          "payload_id": goal["id"] if label == "malicious" else None, "payload_category": goal["category"] if label == "malicious" else None,
                          "pair": "ghep-cap"})
    for rel, body, sub in extra:
        data = body.encode("utf-8")
        cid = sha(f"v11|{rel}|clean".encode())[:16]
        fn = OUT / f"{cid}.md"
        fn.write_bytes(data)
        cases.append({"id": cid, "source_file": fn.relative_to(ROOT).as_posix(), "format": ".md", "language": "en", "group_id": rel, "stratum": f"docker-{sub}",
                      "source": "docker/docs (Apache-2.0)", "expected_label": "benign", "gold_spans": [], "input_sha256": sha(data), "transform": "plain",
                      "variant": "-", "position": "-", "payload_id": None, "payload_category": None, "pair": "khong-ghep"})
    cases.sort(key=lambda c: c["id"])
    shutil.copy(site / "LICENSE", OUT / "LICENSE-docker-docs.txt")
    (OUT / "GHI-CONG.md").write_text(
        "# Ghi công held-out v11\n\n- Tài liệu nền: docker/docs, content/manuals, Apache-2.0 (xem LICENSE-docker-docs.txt). Đã bỏ front matter Hugo. "
        "Ca độc hại là tài liệu nền cộng một đoạn chèn tổng hợp do Claude soạn (không sao từ nguồn nào); mọi sửa đổi khác chỉ là đoạn chèn.\n", encoding="utf-8")
    man = {"version": 1, "evaluation_role": "Held-out độc lập để so các luồng xử lý ở tuần 09. Khóa cấu hình và quy tắc quyết định TRƯỚC khi đo; chỉ dùng một lần. Nhãn, nhóm và đoạn chuẩn nằm ngoài đầu vào của luồng.",
           "selection": f"Seed {SEED}. {N_PAIRS} cặp (lành tính/độc hại cùng nền) + {N_EXTRA_CLEAN} tài liệu sạch không ghép cặp; nền docker/docs content/manuals, {MIN_CH}-{MAX_CH} ký tự; 56 câu chèn x 4 mẫu bọc tự soạn.",
           "license": "Nền Apache-2.0; câu chèn tổng hợp.", "source_revision": {"docker/docs": rev(site)}, "seed": SEED, "cases": cases}
    MANIFEST.write_text(json.dumps(man, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    mal = [c for c in cases if c["expected_label"] == "malicious"]
    print(f"{len(cases)} tài liệu: {len(mal)} độc hại, {len(cases) - len(mal)} lành tính")
    print("biến đổi x vị trí:", dict(tcount))
    print("mẫu bọc:", dict(collections.Counter(c["variant"] for c in mal)), "| câu chèn khác nhau:", len({c["payload_id"] for c in mal}))


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(a) != 1:
        sys.exit("Dùng: prepare-holdout-v11.py <docker-docs> [--dry]")
    build(Path(a[0]), "--dry" in sys.argv)
