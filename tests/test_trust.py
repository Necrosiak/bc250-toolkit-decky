"""What the plugin writes on its own (#2): firmware backups and launch options."""
import ast
import asyncio
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import bios_uma  # noqa: E402


class Restore(unittest.TestCase):
    CURRENT = b"\x07\0\0\0" + bytes(range(1, 101))

    def restore(self, content=None, link=False):
        with tempfile.TemporaryDirectory() as d:
            var, backup = Path(d, "var"), Path(d, "AmdSetup_1.bin")
            var.write_bytes(self.CURRENT)
            if link:
                Path(d, "real").write_bytes(content)
                os.symlink(Path(d, "real"), backup)
            elif content is not None:
                backup.write_bytes(content)
            with mock.patch.object(bios_uma, "find_setup_variable", return_value=var), \
                    mock.patch.object(bios_uma, "_set_immutable"):
                r = bios_uma.restore_backup(backup)
            return r["ok"], var.read_bytes()

    def test_a_real_backup_is_restored(self):
        good = self.CURRENT[:4] + bytes(100 - i for i in range(100))
        self.assertEqual(self.restore(good), (True, good))

    def test_anything_else_never_reaches_the_firmware(self):
        c = self.CURRENT
        for bad in (None, b"", c[:-1], c + b"x", b"\x01\0\0\0" + c[4:], c[:4] + bytes(100)):
            self.assertEqual(self.restore(bad), (False, c))
        self.assertEqual(self.restore(c, link=True), (False, c))


class Launch(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        db = Path(tmp.name, "games_db.json")
        db.write_text(json.dumps({"1": {"launch_options": "A", "configs": [{"launch_options": "B"}]}}))
        cls = next(n for n in ast.parse((ROOT / "main.py").read_text(encoding="utf-8")).body
                   if isinstance(n, ast.ClassDef) and n.name == "Plugin")
        cls.body = [n for n in cls.body
                    if getattr(n, "name", "") in ("_launch_known", "_approve_launch", "apply_game_config")]
        env = {"json": json, "LOCAL_DB_PATH": db}
        exec(compile(ast.Module([cls], []), "main.py", "exec"), env)
        self.p = env["Plugin"]()
        self.saved, self.written = {}, []
        self.p._read_settings = lambda: json.loads(json.dumps(self.saved))
        self.p._write_settings = lambda s: self.saved.update(s)

        async def launch(_app, text):
            self.written.append(text)
            return {"ok": True}

        async def clear(_app):
            return {"ok": True}
        self.p.apply_launch_options, self.p.clear_radv_config = launch, clear

    def apply(self, text, auto, app=1):
        self.p._games_db = {str(app): {"launch_options": text}}
        return asyncio.run(self.p.apply_game_config(app, None, auto))

    def test_options_shipped_with_the_plugin_apply_alone(self):
        self.assertNotIn("launch_new", self.apply("A", True))
        self.apply("B", True)
        self.assertEqual(self.written, ["A", "B"])

    def test_a_new_option_waits_for_the_user(self):
        r = self.apply("evil; %command%", True)
        self.assertEqual((r["ok"], r["launch_new"], r["need_steam_restart"]), (True, "evil; %command%", False))
        self.assertEqual(self.written, [])
        self.assertEqual(self.apply("A", True, app=2)["launch_new"], "A")   # known for another game only
        self.apply("C", False)
        self.apply("C", True)
        self.assertEqual(self.written, ["C", "C"])
        self.assertEqual(self.apply("C2", True)["launch_new"], "C2")


class Cache(unittest.TestCase):
    def test_nothing_is_read_from_the_shared_tmp_folder(self):
        self.assertNotIn('Path("/tmp', (ROOT / "main.py").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
