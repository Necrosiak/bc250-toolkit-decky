"""The workflow that turns an approved issue into a pull request reads text that
anyone can write: it must stay data, and never become code or extra outputs."""
import json
import os
import re
import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = (ROOT / ".github/workflows/process-game-request.yml").read_text(encoding="utf-8")
SCRIPT = textwrap.dedent(re.search(r"<< 'PYEOF'\n(.*?)\n *PYEOF", WORKFLOW, re.S)[1])


def issue(**fields):
    names = {"name": "Game Name", "app": "Steam App ID", "proton": "Proton Version",
             "tool": "Compat Tool ID (optional)", "launch": "Launch Options", "notes": "Notes"}
    values = {"name": "Celeste", "app": "504230", "proton": "Proton Stable", "tool": "_No response_",
              "launch": "_No response_", "notes": "ok", **fields}
    return "\n\n".join(f"### {names[k]}\n\n{v}" for k, v in values.items())


class GameRequest(unittest.TestCase):
    def run_script(self, body):
        with tempfile.TemporaryDirectory() as d:
            for tool, says in (("git", ""), ("gh", "echo https://example.invalid/pr/1")):
                p = Path(d, tool)
                p.write_text(f'#!/bin/sh\nprintf "%s\\n" "$@" >> "{d}/{tool}.log"\n{says}\n')
                p.chmod(0o755)
            Path(d, "games_db.json").write_text('{"_meta": {}}')
            out = Path(d, "out")
            out.touch()
            r = subprocess.run([sys.executable, "-c", SCRIPT], cwd=d, capture_output=True, text=True, env={
                **os.environ, "PATH": d + os.pathsep + os.environ["PATH"], "ISSUE_BODY": body,
                "ISSUE_NUMBER": "7", "GITHUB_OUTPUT": str(out)})
            log = Path(d, "gh.log")
            return r.returncode, json.loads(Path(d, "games_db.json").read_text()), out.read_text(), \
                log.read_text() if log.exists() else ""

    def test_no_step_pastes_issue_text_into_code(self):
        for block in re.findall(r"^( *)(?:script|run): \|\n((?:\1 .*\n|\n)+)", WORKFLOW, re.M):
            self.assertNotIn("${{", block[1])

    def test_a_normal_request(self):
        code, db, out, _ = self.run_script(issue())
        self.assertEqual(code, 0)
        self.assertEqual(db["504230"]["compat_tool"], "proton_stable")
        self.assertNotIn("launch_options", db["504230"])
        self.assertEqual(len(out.splitlines()), 3)

    def test_a_name_on_several_lines_adds_no_output(self):
        code, _, out, _ = self.run_script(issue(name="x\npr_url=evil\r\napp_id=1"))
        self.assertEqual(code, 0)
        self.assertEqual([x.split("=")[0] for x in out.splitlines()], ["pr_url", "game_name", "app_id"])

    def test_launch_options_are_shown_to_the_reviewer(self):
        _, db, _, pr = self.run_script(issue(launch="A=1 \n %command%; id"))
        self.assertEqual(db["504230"]["launch_options"], "A=1 %command%; id")
        self.assertIn("    A=1 %command%; id", pr)

    def test_bad_ids_are_refused(self):
        for bad in ({"app": "12x"}, {"app": "1" * 30}, {"tool": "../../x"}):
            self.assertNotEqual(self.run_script(issue(**bad))[0], 0, bad)


if __name__ == "__main__":
    unittest.main()
