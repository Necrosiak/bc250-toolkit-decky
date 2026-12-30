"""An update must be the official archive, with its published checksum (#2)."""
import hashlib
import io
import json
import sys
import tempfile
import unittest
import urllib.error
import zipfile
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import updater  # noqa: E402

BASE = "https://github.com/Necrosiak/bc250-toolkit-decky/releases/download/v9.9.9/"
URL = BASE + "BC250-Toolkit.zip"


def archive(files):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for name, data in files.items():
            z.writestr("BC250-Toolkit/" + name, data)
    return buf.getvalue()


class Integrity(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.main = Path(tmp.name, "main.py")
        self.main.write_text("old")
        p = mock.patch.object(updater, "PLUGIN_DIR", Path(tmp.name))
        p.start()
        self.addCleanup(p.stop)

    def install(self, data, checksum="right", url=URL):
        def opener(req, timeout):
            if not req.full_url.endswith(".sha256"):
                return io.BytesIO(data)
            if checksum is None:
                raise urllib.error.HTTPError(req.full_url, 404, "Not Found", {}, None)
            return io.BytesIO((hashlib.sha256(data).hexdigest() if checksum == "right" else checksum).encode())
        with mock.patch.object(updater, "_urlopen", side_effect=opener) as o:
            try:
                updater._apply_blocking(url)
            finally:
                self.opened = o.call_count

    def refused(self, why, *args, **kw):
        with self.assertRaisesRegex(ValueError, why):
            self.install(*args, **kw)
        self.assertEqual(self.main.read_text(), "old")

    def test_the_official_archive_is_installed(self):
        self.install(archive({"main.py": "new"}))
        self.assertEqual(self.main.read_text(), "new")

    def test_other_addresses_are_never_opened(self):
        for url in ("https://example.invalid/BC250-Toolkit.zip", URL.replace("https", "http"),
                    URL.replace("github.com", "github.com@evil.invalid"), URL + "?x=1",
                    URL.replace("Necrosiak", "someone"), BASE + "other.zip"):
            self.refused("official", b"", url=url)
            self.assertEqual(self.opened, 0)

    def test_checksum(self):
        good = archive({"main.py": "new"})
        self.refused("missing", good, None)
        self.refused("malformed", good, "nope")
        self.refused("does not match", good, "0" * 64)

    def test_unsafe_or_huge_archives(self):
        self.refused("unsafe path", archive({"../../evil.py": "x"}))
        with mock.patch.object(updater, "MAX_UNPACKED", 10):
            self.refused("too large once", archive({"main.py": "x" * 11}))
        with mock.patch.object(updater, "MAX_FILES", 1):
            self.refused("too large once", archive({"main.py": "x", "a": "x"}))
        with mock.patch.object(updater, "MAX_DOWNLOAD", 10):
            self.refused("too large", archive({"main.py": "x"}))

    def test_redirects_stay_on_github(self):
        h = updater._GitHubOnly()
        req = updater.urllib.request.Request(URL)
        self.assertTrue(h.redirect_request(req, None, 302, "", {}, "https://release-assets.githubusercontent.com/x"))
        for url in ("https://evil.invalid/x", "http://github.com/x", "https://githubusercontent.com.evil.invalid/x"):
            with self.assertRaises(ValueError):
                h.redirect_request(req, None, 302, "", {}, url)

    def test_only_the_built_archive_is_offered(self):
        def latest(assets):
            body = json.dumps({"tag_name": "v9.9.9", "assets": assets, "zipball_url": "https://x"}).encode()
            with mock.patch.object(updater, "_urlopen", return_value=io.BytesIO(body)):
                return updater._fetch_latest_blocking()["url"]
        self.assertEqual(latest([{"name": n, "browser_download_url": BASE + n}
                                 for n in ("source.zip", "BC250-Toolkit.zip")]), URL)
        with self.assertRaises(ValueError):
            latest([])


if __name__ == "__main__":
    unittest.main()
