#!/usr/bin/env python3
"""Portable assertions. No device access. Run with python3 -B tests/check.py."""
# SPDX-License-Identifier: GPL-3.0-only
import hashlib
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import build  # noqa: E402

SH = (ROOT / build.NAME).read_bytes()
JS = build.read("docs/menu.bundle.js")
L = json.loads(build.read("src/zh-CN.json"))


class Release(unittest.TestCase):
    def test_reproducible(self):
        for name, data in build.render().items():
            self.assertEqual((ROOT / name).read_bytes(), data, name)

    def test_installer(self):
        self.assertTrue(SH.startswith(b"#!/bin/sh\n"))
        self.assertNotIn(b"\r", SH)
        self.assertTrue(SH.endswith(b"\n"))
        lines = SH.split(b"\n")
        sha = hashlib.sha256(b"\n".join(lines[:2] + lines[3:])).hexdigest()
        self.assertEqual(lines[2].decode(), "# Payload-SHA256: " + sha)
        self.assertEqual(build.read("SHA256SUMS"), hashlib.sha256(SH).hexdigest() + "  " + build.NAME)

    def test_browser_bundle(self):
        self.assertEqual(SH.decode().split("<<'OCZH_JS'\n")[1].split("\nOCZH_JS\n")[0], JS)
        self.assertEqual(SH.decode().split("<<'OCZH_CSS'\n")[1].split("\nOCZH_CSS\n")[0], build.read("src/panel.css"))
        self.assertNotRegex(JS, r"\b(XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|eval|innerHTML)\b|\.cookie\b")
        self.assertNotRegex(build.read("src/panel.js"),r"\.value\b")
        self.assertEqual(JS.count("fetch("),1)
        for token in ('"/cgi-bin/oczh-groups"', 'mode:"same-origin"', 'credentials:"same-origin"', 'redirect:"error"', 'cache:"no-store"', 'method:"GET"'):
            self.assertIn(token,JS)
        self.assertNotIn("Authorization",JS)
        self.assertNotIn("API_SECRET",JS)
        self.assertIn("api GET /group",SH.decode())
        self.assertNotIn("blackmatrix7",JS)
        self.assertIn('code.dispatchEvent(new Event("input"', JS)
        self.assertNotRegex(build.read("src/panel.css"), r"url\(|@import")
        self.assertIn('"Microsoft YaHei"', build.read("src/panel.css"))
        self.assertNotIn("rm -rf", SH.decode())

    def test_terms(self):
        self.assertEqual(len(L["sections"]), 17)
        for key, title in {
            "general": "常规设置", "proxies": "服务器节点配置", "proxy-groups": "策略组配置",
            "proxy-providers": "代理集配置", "rules": "规则设置", "rule-providers": "规则集",
            "sniffer": "域名嗅探", "tun": "TUN 模式", "profile": "本地缓存"
        }.items():
            self.assertEqual(L["sections"][key][0], title)
        self.assertEqual(L["pages"]["provider-rules"][0], "规则集文件")
        self.assertEqual(L["pages"]["proxy-providers"][0], "代理集文件")
        self.assertEqual(L["buttons"]["applyBtn"][0], "应用配置")
        self.assertGreaterEqual(len(L["messages"]), 200)
        self.assertTrue(all(v.strip() for v in L["messages"].values()))

    def test_local_links(self):
        for file in [*ROOT.glob("*.md"), *ROOT.glob("docs/*.md")]:
            for target in re.findall(r"\]\(([^)]+)\)",file.read_text(encoding="utf-8")):
                if target.startswith(("https://", "#")):
                    continue
                self.assertTrue((file.parent / target.split("#")[0]).exists(), (file,target))

    def test_license_and_release(self):
        self.assertIn("Version 3, 29 June 2007", build.read("LICENSE"))
        self.assertIn("vernesong",build.read("NOTICE"))
        self.assertIn("v" + build.VERSION, build.read("CHANGELOG.md"))
        self.assertIn("v" + build.VERSION, build.read("docs/release.md"))
        self.assertIn("--draft",build.read(".github/workflows/check.yml"))


if __name__ == "__main__":
    unittest.main(verbosity=2)