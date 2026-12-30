"""The disposable browser suite may share a machine with the regular preview."""
import os
base_url = os.environ.get("BANDPILOT_TEST_URL", "http://localhost:3000").rstrip("/")
