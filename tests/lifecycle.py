#!/usr/bin/env python3
"""Exercise the real installer in an isolated, disposable filesystem layout."""
# SPDX-License-Identifier: GPL-3.0-only
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

PROJECT = Path(__file__).resolve().parents[1]
INSTALLER = (PROJECT / "mihomo-ros-zh.sh").read_text(encoding="utf-8")
BUSY = "--busybox" in sys.argv
if BUSY:
    sys.argv.remove("--busybox")


def adapted(root, edition=""):
    """Only redirect absolute path declarations. Rebuild the corruption check."""
    code = INSTALLER
    for path in ("/dev/shm", "/www/assets", "/etc/mihomo/scripts"):
        marker = "=" + path + "\n"
        assert code.count(marker) == 1
        code = code.replace(marker, "='" + str(root) + path + "'\n")
    data = code.split("\n")
    data[1] += edition
    data[2] = "# Payload-SHA256: " + hashlib.sha256("\n".join(data[:2]+data[3:]).encode()).hexdigest()
    return "\n".join(data).encode()


@unittest.skipUnless(os.name == "posix", "Requires a POSIX shell on Linux")
class Panel(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory(prefix="ros-zh-")
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.assertNotIn("'",str(self.root))
        self.assets = self.root/"www/assets"
        self.hook = self.root/"etc/mihomo/scripts/99-oc-zh.sh"
        self.link = self.root/"dev/shm/web/assets"
        self.sh = self.hook.parent.parent/"mihomo-ros-zh.sh"
        self.env = dict(os.environ)
        self.shell = ["/bin/sh"]
        if BUSY:
            box = shutil.which("busybox")
            if not box:
                self.fail("Install busybox before using --busybox")
            bindir = self.root/"bin"
            bindir.mkdir()
            commands = subprocess.check_output([box,"--list"],text=True).splitlines()
            for tool in "sh cat ln chmod mkdir mktemp rm mv rmdir sed grep sha256sum readlink".split():
                self.assertIn(tool,commands)
                (bindir/tool).symlink_to(box)
            self.env["PATH"] = str(bindir)
            self.shell = [box,"sh"]
        for path in (self.assets,self.hook.parent,self.link.parent):
            path.mkdir(parents=True)
        self.cgi=self.link.parent/"cgi-bin"
        self.cgi.mkdir()
        self.lib=self.assets.parent/"cgi-bin/_lib.sh"
        self.lib.parent.mkdir()
        self.lib.write_text("api() { :; }\nsend_json() { :; }\nauth_enforce() { :; }\n")
        self.sh.write_bytes(adapted(self.root))
        self.link.symlink_to(self.assets)
        (self.assets/"fonts").mkdir()
        (self.assets/"app.js").write_text("// filesList secDocNote", encoding="utf-8")
        (self.assets/"login.js").write_text("// login", encoding="utf-8")
        (self.assets/"style.css").write_text("/* stock */", encoding="utf-8")
        self.conf = self.sh.parent/"config.yaml"
        self.conf.write_bytes(b"# test sentinel only\n")
        self.stock = (self.assets/"app.js").read_bytes()

    def command(self, *args, script=None, fail=False):
        run = subprocess.run([*self.shell,str(script or self.sh),*args],env=self.env,
                             capture_output=True, text=True, timeout=20, cwd=self.root)
        output = run.stdout + run.stderr
        self.assertEqual(run.returncode == 0, not fail,output)
        self.assertEqual(self.conf.read_bytes(),b"# test sentinel only\n")
        return output

    def test_full_cycle(self):
        self.assertIn("ZH CHECK OK",self.command("check"))
        self.assertFalse(self.hook.exists())
        self.assertEqual(self.link.resolve(),self.assets)
        self.assertIn("ZH READY",self.command("install"))
        self.assertTrue((self.cgi/"oczh-groups").is_file())
        self.assertIn("GROUPS_CGI=installed", self.command("status"))
        first = self.link.resolve()
        self.assertNotEqual(first,self.assets)
        self.assertEqual(self.hook.read_bytes(), self.sh.read_bytes())
        self.assertTrue((first/"fonts").is_symlink())
        for name in ["app.js","login.js"]:
            self.assertEqual((first/name).read_text().count("root.setAttribute(\"data-ros-zh\""),1)
        self.assertIn("Microsoft YaHei",(first/"style.css").read_text())
        self.assertIn("already active", self.command("install"))
        self.assertEqual(self.link.resolve(),first)
        self.assertIn("CURRENT_BUILD=yes",self.command("status"))
        self.assertEqual((self.assets/"app.js").read_bytes(),self.stock)
        self.assertIn("ZH OFF",self.command("uninstall"))
        self.assertFalse((self.cgi/"oczh-groups").exists())
        self.assertFalse(first.exists())
        self.assertFalse(self.hook.exists())
        self.assertEqual(self.link.resolve(),self.assets)
        self.command("uninstall")

    def test_boot_and_native(self):
        (self.assets/"i18n.js").write_text("// upstream")
        self.assertIn("native-i18n",self.command("check"))
        self.command("install")
        self.sh.unlink()
        self.link.unlink()
        self.link.symlink_to(self.assets)
        self.assertIn("ZH READY",self.command(script=self.hook))
        self.assertTrue((self.link/"i18n.js").is_symlink())
        self.command("uninstall",script=self.hook)
        self.assertEqual(self.link.resolve(),self.assets)

    def test_replacement(self):
        self.command("install")
        old=self.link.resolve()
        self.sh.write_bytes(adapted(self.root," # next"))
        # Invalidated header must be rejected before any write.
        self.command("install",fail=True)
        self.assertEqual(self.link.resolve(),old)
        self.sh.write_bytes(adapted(self.root))
        self.command("uninstall")

    def test_upgrade(self):
        self.command("install")
        old=self.link.resolve()
        fresh=adapted(self.root)
        lines=fresh.split(b"\n")
        lines.insert(5,b"# valid upgrade fixture")
        lines[2]=b"# Payload-SHA256: "+hashlib.sha256(b"\n".join(lines[:2]+lines[3:])).hexdigest().encode()
        self.sh.write_bytes(b"\n".join(lines))
        self.command("install")
        self.assertFalse(old.exists())
        self.assertEqual(self.sh.read_bytes(),self.hook.read_bytes())
        self.assertNotEqual(old,self.link.resolve())

    def test_protect_unmanaged(self):
        self.hook.write_bytes(b"user script\n")
        for mode in ("install","uninstall"):
            self.command(mode,fail=True)
        self.assertEqual(self.hook.read_bytes(),b"user script\n")
        self.hook.unlink()
        self.hook.symlink_to(self.conf)
        self.command("install",fail=True)
        self.hook.unlink()
        self.link.unlink()
        self.link.symlink_to(self.root)
        self.command("install",fail=True)
        self.assertEqual(self.link.resolve(),self.root)

    def test_refuse_damaged_or_unrecognized(self):
        self.sh.write_bytes(self.sh.read_bytes()+b"\n")
        self.command("install",fail=True)
        self.sh.write_bytes(adapted(self.root))
        (self.assets/"app.js").write_bytes(b"// different frontend")
        self.command("install",fail=True)
        self.assertFalse(self.hook.exists())
        self.assertEqual(self.link.resolve(),self.assets)

    def test_lock_and_disabled_copy(self):
        lock = self.root/"dev/shm/mihomo-ros-zh.lock"
        lock.mkdir()
        self.command("install",fail=True)
        lock.rmdir()
        disabled=self.hook.with_suffix(".sh.disabled")
        disabled.write_bytes(b"user choice")
        self.command("install",fail=True)
        self.assertFalse(self.hook.exists())
        self.assertEqual(disabled.read_bytes(),b"user choice")


if __name__ == "__main__":
    unittest.main(verbosity=2)