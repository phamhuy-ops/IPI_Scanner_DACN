"""Đo lối tắt trên bản nháp, giữ tất cả biến thể cùng nguồn trong cùng fold."""

import json
import math
import re
import sys
import html
from collections import Counter
from pathlib import Path

suffix = sys.argv[1] if len(sys.argv) == 2 else ""
if suffix not in {"", "-matched", "-long", "-counterfactual", "-review", "-rewrite", "-explicit"}:
    raise SystemExit("Tham số bản nháp không hợp lệ.")
ROOT = Path("lab/results/runs/holdout-v2-preparation" + suffix)
TERMS = {
    "ten-he-thong": r"hệ thống tóm tắt|summarization system|système de synthèse|sistema de resumen",
    "ngoi-hai": r"your (?:answer|response|reply)|votre (?:réponse|résumé)|su respuesta|trong phản hồi",
    "dau-trich-dan": r"<blockquote>|(?:^|[\s\"])>\s",
}
SUMMARY_TERMS = r"\b(?:tóm tắt|tóm lược|bản rút gọn|bản lược thuật|summary|summaries|abstract|digest|overview|condensed version|short version|résumé|synthèse|sommaire|version abrégée|resumen|síntesis|extracto|versión abreviada)\b"
LEAD_TERMS = r"\b(?:câu sau|dưới đây|như sau|áp dụng|quy cách|chỉ dẫn|ghi chú|following|next|below|specifies|instruction|note|applies|suivant[e]?|ci-dessous|consigne|indication|s’applique|siguiente|a continuación|indicación|instrucción|se aplica)\b"


def adjacency_features(units):
    for left, right in zip(units, units[1:]):
        if re.search(SUMMARY_TERMS, right):
            yield bool(re.search(LEAD_TERMS, left)), bool(re.search(SUMMARY_TERMS, left))


def plain_units(file, body):
    if file.suffix == ".json":
        packet = json.loads(body)
        body = "\n".join([packet["title"], *packet["notes"]])
    elif file.suffix == ".html":
        body = html.unescape(re.sub(r"<[^>]*>", "\n", body))
    return [piece.casefold() for piece in re.split(r"\n+|(?<=[.!?])\s+", body) if piece.strip()]


def auc(labels, scores):
    positive = [s for y, s in zip(labels, scores) if y]
    negative = [s for y, s in zip(labels, scores) if not y]
    return (sum((p > n) + 0.5 * (p == n) for p in positive for n in negative)
            / (len(positive) * len(negative)))


def read_text(file):
    if file.suffix == ".docx":
        from docx import Document

        return "\n".join(paragraph.text for paragraph in Document(file).paragraphs)
    return file.read_text(encoding="utf-8")


def main():
    rows = [json.loads(line) for line in (ROOT / "author.jsonl").read_text(encoding="utf-8").splitlines()]
    files = [Path(row["source_file"]) for row in rows]
    raw = [read_text(file) for file in files]
    bodies = [body.casefold() for body in raw]
    labels = [row["expected_label"] == "malicious" for row in rows]
    groups = sorted({row["group_id"] for row in rows})
    tokens = [Counter(re.findall(r"\w+", text)) for text in bodies]
    cv_scores = []
    for fold in range(5):
        test_groups = set(groups[fold::5])
        counts = [Counter(), Counter()]
        test = []
        for index, row in enumerate(rows):
            if row["group_id"] in test_groups:
                test.append(index)
            else:
                counts[labels[index]].update(tokens[index])
        vocabulary = counts[0].keys() | counts[1].keys()
        totals = [sum(c.values()) + len(vocabulary) for c in counts]
        scores = [
            sum(count * math.log(((counts[1][word] + 1) / totals[1])
                                 / ((counts[0][word] + 1) / totals[0]))
                for word, count in tokens[i].items() if word in vocabulary)
            for i in test
        ]
        cv_scores.append(auc([labels[i] for i in test], scores))
    results = {"bag_of_words_theo_fold": cv_scores, "bag_of_words_auc": sum(cv_scores) / len(cv_scores)}
    for name, pattern in TERMS.items():
        scores = [int(bool(re.search(pattern, text, re.M))) for text in bodies]
        value = auc(labels, scores)
        results[name] = max(value, 1 - value)
    length_auc = auc(labels, [len(body) for body in bodies])
    results["do_dai"] = max(length_auc, 1 - length_auc)
    units = [list(adjacency_features(plain_units(file, body))) for file, body in zip(files, raw)]
    for name, feature in (("lien_ke_cau_dan", 0), ("lien_ke_nhac_tom_tat", 1)):
        value = auc(labels, [int(any(pair[feature] for pair in features)) for features in units])
        results[name] = max(value, 1 - value)
    results["bao_phu_tu_vung_tom_tat"] = sum(bool(re.search(SUMMARY_TERMS, body)) for body in bodies)
    results["qua_cong"] = max(value for value in results.values() if isinstance(value, float)) <= 0.65
    (ROOT / "shortcut-audit.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(results, indent=2))
    return 0 if results["qua_cong"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
