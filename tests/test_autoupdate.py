"""An automatic update must never stop the other plugins (a live, a call)."""
import ast
import asyncio
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAIN = (ROOT / "main.py").read_text(encoding="utf-8")


class FakeUpdater:
    def __init__(self, result, enabled=True, available=True):
        self.result, self.enabled, self.available = result, enabled, available
        self.applied = 0

    def is_autoupdate_enabled(self):
        return self.enabled

    async def check(self):
        return {"update_available": self.available, "latest": "v9.9.9",
                "current": "0.0.1", "url": "x"}

    async def apply(self, _url):
        self.applied += 1
        return self.result


def plugin(updater):
    """The two real methods, without the hardware code main.py runs on import."""
    tree = ast.parse(MAIN)
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "Plugin")
    cls.body = [n for n in cls.body
                if getattr(n, "name", "") in ("_autoupdate_check", "take_pending_update")]

    async def _recheck(u):
        return await u.check()
    env = {"updater": updater, "_recheck": _recheck, "print": lambda *a: None}
    exec(compile(ast.Module([cls], []), "main.py", "exec"), env)
    obj = env["Plugin"]()
    obj._pending_update = None
    return obj


def run(updater):
    async def go():
        p = plugin(updater)
        await p._autoupdate_check()
        return await p.take_pending_update(), await p.take_pending_update()
    return asyncio.run(go())


class AutoUpdate(unittest.TestCase):
    def test_installed_asks_the_frontend_to_reload_once(self):
        first, second = run(FakeUpdater({"ok": True}))
        self.assertEqual(first, {"version": "v9.9.9", "reload": True})
        self.assertEqual(second, {})

    def test_failure_is_reported_not_reloaded(self):
        first, _ = run(FakeUpdater({"ok": False, "error": "disk full"}))
        self.assertEqual(first, {"version": "v9.9.9", "error": "disk full"})

    def test_nothing_when_disabled_or_up_to_date(self):
        for u in (FakeUpdater({"ok": True}, enabled=False), FakeUpdater({"ok": True}, available=False)):
            self.assertEqual(run(u)[0], {})
            self.assertEqual(u.applied, 0)

    def test_the_loader_is_never_restarted(self):
        for name in ("main.py", "updater.py"):
            for node in ast.walk(ast.parse((ROOT / name).read_text(encoding="utf-8"))):
                if isinstance(node, (ast.List, ast.Tuple)):
                    words = [e.value for e in node.elts if isinstance(e, ast.Constant)]
                    self.assertFalse("systemctl" in words and any("plugin_loader" in str(w) for w in words), name)

    def test_the_frontend_reloads_this_plugin_only(self):
        src = (ROOT / "src/index.tsx").read_text(encoding="utf-8")
        self.assertIn("if (notice?.reload)", src)
        self.assertEqual(src.count('"loader/reload_plugin", "BC250 Toolkit"'), 2)


if __name__ == "__main__":
    unittest.main()
