import importlib.util
import pathlib
import unittest
from unittest.mock import patch, MagicMock
import io
import json

spec = importlib.util.spec_from_file_location("gate", pathlib.Path(__file__).with_name("check_openssf.py"))
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)

class GateTests(unittest.TestCase):
    def test_accepted_levels(self):
        for level in ("passing", "silver", "gold"):
            self.assertEqual(gate.validate({"badge_level": level}), level)

    def test_rejected_levels_and_malformed_data(self):
        for data in ({}, {"badge_level": "in_progress"}, {"badge_level": "baseline-1"}, {"badge_level": 100}, [], None):
            with self.subTest(data=data), self.assertRaises(ValueError):
                gate.validate(data)

    def test_invalid_repo_does_not_contact_api(self):
        with patch.dict(gate.os.environ, {"GITHUB_REPOSITORY": "../bad/repo"}), patch.object(gate.urllib.request, "urlopen") as request:
            with self.assertRaises(ValueError):
                gate.main()
            request.assert_not_called()

    def test_network_failure_blocks(self):
        with patch.dict(gate.os.environ, {"GITHUB_REPOSITORY": "ForOppdrag/example"}), patch.object(gate.urllib.request, "urlopen", side_effect=TimeoutError):
            with self.assertRaises(TimeoutError):
                gate.main()

    def test_unexpected_redirect_blocks(self):
        response = MagicMock()
        response.__enter__.return_value = response
        response.geturl.return_value = "https://example.org/projects/1/badge.json"
        with patch.dict(gate.os.environ, {"GITHUB_REPOSITORY": "ForOppdrag/example"}), patch.object(gate.urllib.request, "urlopen", return_value=response):
            with self.assertRaises(ValueError):
                gate.main()

    def test_repository_specific_request(self):
        response = MagicMock()
        response.__enter__.return_value = response
        response.geturl.return_value = "https://www.bestpractices.dev/projects/1/badge.json"
        response.read.return_value = json.dumps({"badge_level": "passing"})
        with patch.dict(gate.os.environ, {"GITHUB_REPOSITORY": "ForOppdrag/example"}), patch.object(gate.urllib.request, "urlopen", return_value=response) as request, patch("sys.stdout", new=io.StringIO()):
            gate.main()
            url = request.call_args.args[0]
            self.assertEqual(gate.urllib.parse.parse_qs(gate.urllib.parse.urlparse(url).query)["url"], ["https://github.com/ForOppdrag/example"])

if __name__ == "__main__":
    unittest.main()
