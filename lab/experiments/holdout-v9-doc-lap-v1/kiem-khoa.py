#!/usr/bin/env python3
"""Kiểm tra (hoặc tạo) hash của một tệp khóa: các tệp lẻ và cây thư mục. Hash sau khi đổi CRLF -> LF
(Git trên Windows đổi dấu xuống dòng). Dùng: python kiem-khoa.py <khoa.json> [--tao]  (chạy từ gốc repo)"""
import hashlib, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def h(p):
    return hashlib.sha256(Path(p).read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def tree(d):
    rows = sorted(p for p in (ROOT / d).rglob("*") if p.is_file() and p.suffix in (".js", ".cjs", ".mjs", ".json"))
    return hashlib.sha256("".join(f"{p.relative_to(ROOT).as_posix()}\0{h(p)}\n" for p in rows).encode()).hexdigest()


def main():
    khoa = Path(sys.argv[1])
    d = json.loads(khoa.read_text(encoding="utf-8"))
    files, trees = list(d["sha256"]), list(d["sha256_cay"])
    got = {"sha256": {f: h(ROOT / f) for f in files}, "sha256_cay": {t: tree(t) for t in trees}}
    if "--tao" in sys.argv:
        d.update(got)
        khoa.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print("đã ghi hash vào", khoa)
        return
    bad = [k for sec in got for k, v in got[sec].items() if d[sec][k] != v]
    if bad:
        sys.exit(f"KHÔNG KHỚP bản khóa: {bad}")
    print(f"khớp bản khóa: {len(files)} tệp, {len(trees)} cây thư mục")


if __name__ == "__main__":
    main()
