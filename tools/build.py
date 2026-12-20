#!/usr/bin/env python3
"""Build the offline sh and browser demo. Python 3.9+, standard library only."""
# SPDX-License-Identifier: GPL-3.0-only
import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
NAME = "mihomo-ros-zh.sh"


def read(path):
    return (ROOT / path).read_text(encoding="utf-8").rstrip("\n")


def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate locale entry: {key}")
        result[key] = value
    return result


def digest(data):
    return hashlib.sha256(data).hexdigest()


def render():
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-rc\.\d+)?", VERSION):
        raise ValueError("VERSION must be x.y.z or x.y.z-rc.n")
    terms = json.loads(read("src/zh-CN.json"), object_pairs_hook=unique)
    data = json.dumps(terms, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    code = read("src/panel.js").replace("/*__RULES__*/",read("src/rules.js"))
    if code.count("/*__LOCALE__*/ {}") != 1:
        raise ValueError("Missing locale marker")
    js = code.replace("__VERSION__", VERSION).replace("/*__LOCALE__*/ {}", data)
    css = read("src/panel.css")
    if any(k in (js + "\n" + css).splitlines() for k in ("OCZH_JS", "OCZH_CSS")):
        raise ValueError("Here-document terminator in source")
    template = read("src/installer.sh.in")
    for token in ("@CSS@", "@JS@", "@VERSION@", "@DIGEST@"):
        if template.count(token) != (2 if token == "@VERSION@" else 1):
            raise ValueError(f"Unexpected marker count: {token}")
    sh = template.replace("@VERSION@", VERSION).replace("@CSS@", css).replace("@JS@", js) + "\n"
    lines = sh.split("\n")
    if lines[2] != "# Payload-SHA256: @DIGEST@":
        raise ValueError("Expected checksum on line 3")
    payload_hash = digest("\n".join(lines[:2] + lines[3:]).encode())
    sh = sh.replace("@DIGEST@", payload_hash, 1).encode()
    return {NAME: sh, "SHA256SUMS": f"{digest(sh)}  {NAME}\n".encode(),
            "docs/menu.bundle.js": (js + "\n").encode()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check without writing")
    args = parser.parse_args()
    for name, content in render().items():
        path = ROOT / name
        if args.check:
            if not path.is_file() or path.read_bytes() != content:
                raise SystemExit(f"Out of date: {name}. Run python3 tools/build.py")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
        print(name, len(content), digest(content))


if __name__ == "__main__":
    main()