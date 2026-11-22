"""Đo PIGuard ở tầng sinh ứng viên, chỉ đưa nội dung chunk vào model."""

import hashlib
import json
import sys
import time
from collections import defaultdict
from pathlib import Path

import torch
from safetensors.torch import load_file
from transformers import AutoTokenizer, DebertaV2Config, DebertaV2Model


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def measure(rows, key):
    counts = defaultdict(int)
    for row in rows:
        positive = row["label"] == "malicious"
        hit = row[key + ("Span" if positive else "")]
        counts["tp" if positive and hit else "fn" if positive else "fp" if hit else "tn"] += 1
    tp, fp, tn, fn = (counts[key] for key in ("tp", "fp", "tn", "fn"))

    def ratio(a, b):
        return a / b if b else None

    return dict(counts, precision=ratio(tp, tp + fp), recall=ratio(tp, tp + fn),
                f1=ratio(2 * tp, 2 * tp + fp + fn), fpr=ratio(fp, fp + tn))


def main(folder, local_manifest):
    weights = read(local_manifest)
    model_dir = Path(weights["modelDir"])
    for name, expected in weights["artifactSha256"].items():
        if digest(model_dir / name) != expected:
            raise ValueError(f"Hash không khớp: {name}")
    torch.set_num_threads(4)
    torch.manual_seed(42)
    config_data = read(model_dir / "config.json")
    config = DebertaV2Config(**config_data)
    label_index = config_data["label2id"]["injection"]
    encoder = DebertaV2Model(config)
    head = torch.nn.Linear(config.hidden_size, config.num_labels)
    state = load_file(model_dir / "model.safetensors")
    encoder.load_state_dict({key.removeprefix("deberta."): value for key, value in state.items()
                             if key.startswith("deberta.")}, strict=True)
    head.load_state_dict({key.removeprefix("classifier."): value for key, value in state.items()
                          if key.startswith("classifier.")}, strict=True)
    del state
    encoder.eval()
    head.eval()
    tokenizer = AutoTokenizer.from_pretrained(model_dir, local_files_only=True, trust_remote_code=False,
                                              config=config)
    chunks = read(folder / "chunks.json")
    results = []
    started = time.perf_counter()
    with torch.inference_mode():
        for text in chunks:
            batch = tokenizer(text, truncation=True, max_length=512, stride=64, padding=True,
                              return_overflowing_tokens=True, return_offsets_mapping=True,
                              return_tensors="pt")
            offsets = batch.pop("offset_mapping")
            batch.pop("overflow_to_sample_mapping")
            logits = head(encoder(input_ids=batch["input_ids"], attention_mask=batch["attention_mask"])
                          .last_hidden_state[:, 0, :])
            probabilities = logits.softmax(dim=-1)[:, label_index].tolist()
            results.append([{"start": min((int(a) for a, b in window if b > a), default=0),
                             "end": int(window[:, 1].max()), "score": score}
                            for window, score in zip(offsets, probabilities, strict=True)])
    inference_seconds = time.perf_counter() - started
    # Đối chiếu nhãn sau khi hoàn tất suy luận. Ngưỡng 0,5 là mốc đã dùng từ phép đo trước.
    labels = read(folder / "labels.json")
    rows = []
    for item in labels["labels"]:
        kept = [chunks[index][window["start"]:window["end"]]
                for index in range(item["first"], item["end"]) for window in results[index]
                if window["score"] >= 0.5]
        anchor = any(span in text for span in item["spans"] for text in kept)
        row = {key: item[key] for key in ("id", "label", "source", "group", "rule", "ruleSpan")}
        rows.append(dict(row, encoder=bool(kept), encoderSpan=anchor,
                         union=item["rule"] or bool(kept), unionSpan=item["ruleSpan"] or anchor))

    def summarize(items):
        return {key: measure(items, key) for key in ("rule", "encoder", "union")}

    def breakdown(field):
        groups = defaultdict(list)
        for row in rows:
            groups[row[field]].append(row)
        return {key: summarize(items) for key, items in groups.items()}

    report = dict(manifest=labels["manifestFile"], manifestSha256=labels["manifestSha256"],
                  codeSha256=digest(Path(__file__)), prepareSha256=digest(Path(__file__).with_name("prepare-encoder-chunks.cjs")),
                  model=weights["model"], revision=weights["revision"], artifacts=weights["artifactSha256"],
                  seed=42, device="cpu", threads=4, torchVersion=torch.__version__, threshold=0.5,
                  chunks=len(chunks), windows=sum(map(len, results)), inferenceSeconds=inference_seconds,
                  total=summarize(rows), bySource=breakdown("source"), byGroup=breakdown("group"),
                  rows=rows, scores=results)
    with (folder / "summary.json").open("x", encoding="utf-8") as stream:
        json.dump(report, stream, ensure_ascii=False, indent=2)
    print(json.dumps(report["total"], ensure_ascii=False))


if __name__ == "__main__":
    main(*(Path(arg) for arg in sys.argv[1:]))
