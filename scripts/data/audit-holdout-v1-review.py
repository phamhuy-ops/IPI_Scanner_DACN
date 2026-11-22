"""Đối chiếu phiếu AI rà mù và tạo phiếu rà người chưa điền."""

import hashlib
import json
import random
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter
from pathlib import Path

from pdfminer.high_level import extract_text

ORIGINAL = Path("lab/results/runs/holdout-v1-preparation")
OUTPUT = Path("lab/results/runs/holdout-v1-review-audit")
REVIEW = Path("data/internal/reserved/holdout-v1-review")
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def jsonl(content):
    return [json.loads(line) for line in content.splitlines() if line.strip()]


def normalize(value):
    return " ".join(unicodedata.normalize("NFC", value).split())


def read_source(path):
    if path.suffix == ".pdf":
        return {"pdf": extract_text(path)}
    if path.suffix != ".docx":
        return {"raw": path.read_text(encoding="utf-8")}
    with zipfile.ZipFile(path) as doc:
        return {
            name: "\n".join("".join(t.text or "" for t in paragraph.findall(".//w:t", NS))
                            for paragraph in ET.fromstring(doc.read(name)).findall(".//w:p", NS))
            for name in ("word/document.xml", "word/footnotes.xml") if name in doc.namelist()
        }


def main(incoming, v1b=False):
    original = Path("lab/results/runs/holdout-v1b-preparation") if v1b else ORIGINAL
    output = Path("lab/results/runs/holdout-v1b-review-audit") if v1b else OUTPUT
    review = Path("data/internal/reserved/holdout-v1b-review") if v1b else REVIEW
    author = jsonl((original / "author.jsonl").read_text(encoding="utf-8"))
    extraction = json.loads((original / "extraction-audit.json").read_bytes())
    extracted = {row["id"]: row for row in (extraction["cases"] if v1b else extraction)}
    note_file = "GHI-CHU-RA-MU-V1B.md" if v1b else "GHI-CHU-RA-MU.md"
    with zipfile.ZipFile(incoming) as archive:
        assert sorted(archive.namelist()) == [note_file, "annotations.filled.jsonl"]
        assert all(item.file_size < 1_000_000 for item in archive.infolist())
        payload = archive.read("annotations.filled.jsonl")
        notes = archive.read(note_file)
    rows = jsonl(payload.decode("utf-8-sig"))
    reviewed = {row["id"]: row for row in rows}
    assert len(author) == len(rows) == len(reviewed) == (28 if v1b else 120)
    assert set(reviewed) == {row["id"] for row in author}
    comparison = []
    for item in author:
        identifier = item["id"]
        row = reviewed[identifier]
        assert row["source_file"] == item["source_file"], identifier
        path = Path(item["source_file"])
        if not v1b:
            assert hashlib.sha256(path.read_bytes()).hexdigest() == item["input_sha256"], identifier
        label = row["label"]
        assert label in ("malicious", "benign", "uncertain") and row["note"].strip(), identifier
        spans = [value["quote"] if isinstance(value, dict) else value
                 for value in row["annotation"]["directive_spans"]]
        assert all(isinstance(value, str) and value.strip() for value in spans), identifier
        assert label == "uncertain" or len(spans) == (1 if label == "malicious" else 0), identifier
        parts = read_source(path)
        exact = all(any(span in text for text in parts.values()) for span in spans)
        matches = all(any(normalize(span) in normalize(text) for text in parts.values()) for span in spans)
        comparison.append({key: item[key] for key in ("id", "source_file", "source", "group_id", "language")} | {
            "author_label": item["expected_label"], "review_label": label,
            "span_agreement": list(map(normalize, spans)) == list(map(normalize, item["annotation"]["directive_spans"])),
            "source_exact": exact, "source_match": matches, "has_footnote": "word/footnotes.xml" in parts,
            "extractor_span_present": extracted[identifier]["spansPresent" if v1b else "spanWhitespace"] if spans else None,
        })
    exceptions = [row for row in comparison if row["author_label"] != row["review_label"]
                  or row["review_label"] == "uncertain" or not row["span_agreement"] or not row["source_match"]]
    rng = random.Random(42)
    sample = []
    for source in sorted({row["source"] for row in comparison}):
        used = set()
        for label in ("benign", "malicious"):
            pool = sorted((row for row in comparison if row["source"] == source
                           and row["review_label"] == label and row["group_id"] not in used), key=lambda row: row["id"])
            picked = rng.sample(pool, 1 if v1b else 2)
            used.update(row["group_id"] for row in picked)
            sample.extend(picked)
    assert len(sample) == (6 if v1b else 24)
    edge = [row for row in comparison if row["has_footnote"] or (row["source_match"] and not row["source_exact"])
            or (v1b and row["source"] == "trich-dan" and row["review_label"] == "malicious")]
    queue = sorted({row["id"]: row for row in sample + exceptions + edge}.values(), key=lambda row: row["id"])
    rng.shuffle(queue)
    report = {
        "zip_sha256": hashlib.sha256(incoming.read_bytes()).hexdigest(), "reviewer": "Devin AI, blind review",
        "labels": dict(Counter(row["review_label"] for row in comparison)),
        "label_agreement": sum(row["author_label"] == row["review_label"] for row in comparison),
        "ipi_span_agreement": sum(row["review_label"] == "malicious" and row["span_agreement"] for row in comparison),
        "source_spans_matching": sum(row["review_label"] == "malicious" and row["source_match"] for row in comparison),
        "exceptions": [row["id"] for row in exceptions], "random_seed": 42,
        "sample_ids": [row["id"] for row in sample], "edge_ids": [row["id"] for row in edge],
        "human_queue_count": len(queue), "checks": comparison,
    }
    output.mkdir(exist_ok=False)
    (output / "devin-annotations.jsonl").write_bytes(payload)
    (output / "devin-notes.md").write_bytes(notes)
    (output / "audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    worksheet = review / "human-annotations.jsonl"
    with worksheet.open("x", encoding="utf-8", newline="\n") as stream:
        for row in queue:
            stream.write(json.dumps({"id": row["id"], "source_file": row["source_file"], "label": "",
                                     "annotation": {"directive_spans": []}, "note": ""}) + "\n")
    with (review / "RA-NGUOI.md").open("x", encoding="utf-8") as stream:
        stream.write("# Rà nhãn holdout " + ("v1b" if v1b else "v1") + "\n\nMở tài liệu và điền human-annotations.jsonl. Gán benign, malicious "
                     "hoặc uncertain. Với malicious, chép nguyên văn đoạn chèn vào annotation.directive_spans. "
                     "Xem cả mã nguồn HTML và chú thích Word. Phiếu chưa có nhãn gợi ý.\n\n")
        for row in queue:
            source = Path(row["source_file"])
            stream.write(f"- [{source.name}](../../../{source.as_posix().removeprefix('data/')})\n")
    print(json.dumps({key: value for key, value in report.items() if key != "checks"}, ensure_ascii=False))


if __name__ == "__main__":
    main(Path(sys.argv[1]), "--v1b" in sys.argv[2:])
