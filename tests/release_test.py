"""Release-stage tests for the PythonNexus desktop shell + services.

Runs HEADLESS against real subprocesses (the execution service, the launcher)
inside a temporary PYTHONNEXUS_DATA_DIR so nothing touches real user data.

Run from the repo root with:
    python tests/release_test.py
    (unittest discovery: python -m unittest discover tests -p 'release_test.py')
"""
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.request

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO_ROOT, "desktop"))

import paths  # noqa: E402
import service_manager  # noqa: E402
import check_environment  # noqa: E402

TEMPDIR = tempfile.mkdtemp(prefix="pythonnexus-release-test-")
os.environ["PYTHONNEXUS_DATA_DIR"] = os.path.join(TEMPDIR, "appdata")

SERVICE_PORT = 8891
WEB_PORT = 8892


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def http_payload(url, payload, timeout=6):
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}, method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


class PathTests(unittest.TestCase):
    def test_data_dirs_created(self):
        created = paths.ensure_data_dirs()
        self.assertEqual(len(created), 6)
        for name in ("data", "projects", "backups", "logs", "cache", "config"):
            self.assertTrue(os.path.isdir(os.path.join(paths.base_data_dir(), name)), name)

    def test_portable_detection(self):
        # False in a dev checkout (no portable.flag); portable mode toggles it.
        self.assertFalse(paths.is_portable())

    def test_web_dist_resolves(self):
        web = paths.web_dist_dir()
        self.assertTrue(os.path.isfile(os.path.join(web, "index.html")), web)


class ServiceManagerTests(unittest.TestCase):
    def test_port_conflict_reported(self):
        with socket.socket() as s:
            s.bind(("127.0.0.1", SERVICE_PORT))
            s.listen(16)  # generous backlog so is_healthy probe doesn't starve it
            outcome = service_manager.start_service(SERVICE_PORT)
            self.assertEqual(outcome["status"], "port_conflict")

    def test_full_lifecycle(self):
        port = free_port()
        outcome = service_manager.start_service(port)
        self.assertEqual(outcome["status"], "started", outcome.get("error"))
        try:
            self.assertTrue(service_manager.is_healthy(port))

            # /env
            env = service_manager.http_get_json(f"http://127.0.0.1:{port}/env")
            self.assertEqual(env["dataDir"], paths.base_data_dir())
            self.assertIn("backups", env["dirs"])

            # /run
            result = http_payload(
                f"http://127.0.0.1:{port}/run",
                {"code": "print(6 * 7)", "timeoutMs": 5000},
            )
            self.assertTrue(result["ok"])
            self.assertIn("42", result["stdout"])

            # backups: create, list, read, bad-name guard, delete
            payload_json = json.dumps({"app": "pythonnexus", "state": {"xp": 3}})
            created = http_payload(
                f"http://127.0.0.1:{port}/backups",
                {"name": "unit-test-backup", "payload": payload_json},
            )
            self.assertTrue(created["ok"], created)
            fname = created["file"]
            self.assertEqual(fname, "unit-test-backup.json")

            listing = service_manager.http_get_json(f"http://127.0.0.1:{port}/backups")
            self.assertTrue(any(b["name"] == fname for b in listing["backups"]))

            read = service_manager.http_get_json(f"http://127.0.0.1:{port}/backups/{fname}")
            self.assertEqual(parse_payload(read["payload"])["state"]["xp"], 3)

            # traversal / other-dir protections must fail cleanly
            try:
                http_payload(f"http://127.0.0.1:{port}/backups", {"name": "../evil.json", "payload": payload_json})
                self.fail("traversal name should have been rejected")
            except Exception:
                pass

            try:
                service_manager.http_get_json(f"http://127.0.0.1:{port}/backups/..%2F..%2Fwin.ini")
                self.fail("traversal read should have been rejected")
            except urllib.error.HTTPError as err:
                err.close()  # expected 404; discard cleanly
                self.assertEqual(err.code, 404)

            delete_req = urllib.request.Request(f"http://127.0.0.1:{port}/backups/{fname}", method="DELETE")
            with urllib.request.urlopen(delete_req, timeout=6) as resp:
                deleted = json.loads(resp.read().decode("utf-8"))
            self.assertTrue(deleted["ok"])
        finally:
            service_manager.stop_service(port)

    def test_backup_writes_into_scoped_dir(self):
        port = free_port()
        outcome = service_manager.start_service(port)
        self.assertEqual(outcome["status"], "started", outcome.get("error"))
        try:
            result = http_payload(
                f"http://127.0.0.1:{port}/backups",
                {"payload": json.dumps({"x": 1})},
            )
            self.assertTrue(result["ok"])
            full = os.path.join(paths.backups_dir(), result["file"])
            self.assertTrue(os.path.isfile(full), full)
        finally:
            service_manager.stop_service(port)


class LauncherTests(unittest.TestCase):
    def test_launcher_smoke(self):
        port = free_port()
        web_port = free_port()
        proc = subprocess.run(
            [
                sys.executable, os.path.join(REPO_ROOT, "desktop", "launcher.py"),
                "--smoke", "--port", str(port), "--web-port", str(web_port),
            ],
            capture_output=True, text=True, timeout=90, cwd=REPO_ROOT,
        )
        self.assertIn("SMOKE_OK", proc.stdout or proc.stderr, proc.stdout + proc.stderr)
        self.assertEqual(proc.returncode, 0)
        # service must have been stopped cleanly
        self.assertFalse(service_manager.is_healthy(port))


class EnvironmentCheckTests(unittest.TestCase):
    def test_environment_check(self):
        results = check_environment.check()
        by_name = {r[0]: r for r in results}
        self.assertTrue(by_name["Python interpreter"][2])
        self.assertTrue(by_name["Execution service script"][2])
        self.assertIn("Application data directory", by_name)


class BackupParsingTests(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(parse_payload(json.dumps({"state": {"xp": 5}}))["state"]["xp"], 5)


def parse_payload(text):
    return json.loads(text)


if __name__ == "__main__":
    try:
        unittest.main(verbosity=2)
    finally:
        shutil.rmtree(TEMPDIR, ignore_errors=True)