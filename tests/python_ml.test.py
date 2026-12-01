#!/usr/bin/env python3
"""
College of Keys — Automated Python ML Unit Tests (Issue #228)
Covers pure helpers in python_ml/transcribe_quest.py and python_ml/omr_import.py
without requiring heavy GPU/ML weights to be installed.
"""

import io
import json
import re
import sys
import types
import unittest
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "python_ml"))

import transcribe_quest as tq  # noqa: E402
import omr_import  # noqa: E402


class TestTranscribeQuestHelpers(unittest.TestCase):
    def test_format_lrc_ts_rollover_and_padding(self):
        self.assertEqual(tq._format_lrc_ts(0.0), "00:00.00")
        self.assertEqual(tq._format_lrc_ts(12.5), "00:12.50")
        self.assertEqual(tq._format_lrc_ts(65.05), "01:05.05")

    def test_sanitize_filename_strips_unsafe_chars(self):
        cleaned = tq.sanitize_filename('My: Song? *Live* / 2026')
        self.assertTrue(cleaned)
        for bad in (":", "?", "*", "/"):
            self.assertNotIn(bad, cleaned)

    def test_align_known_lyrics_formats_brackets_and_word_tags(self):
        """Regression test for #198: no angled=True TypeError and valid [mm:ss.xx] <mm:ss.xx> output."""
        fake_word1 = types.SimpleNamespace(start=1.25, word="Hello")
        fake_word2 = types.SimpleNamespace(start=1.75, word="bard")
        fake_seg = types.SimpleNamespace(start=1.25, text="Hello bard", words=[fake_word1, fake_word2])
        fake_result = types.SimpleNamespace(segments=[fake_seg])

        class FakeModel:
            def align(self, audio_path, text, language=None):
                return fake_result

        fake_sw = types.ModuleType("stable_whisper")
        fake_sw.load_model = lambda name, device="cpu": FakeModel()

        tmp_wav = REPO_ROOT / "package.json"  # any existing file path
        with mock.patch.dict(sys.modules, {"stable_whisper": fake_sw}), \
             mock.patch("importlib.util.find_spec", return_value=object()):
            out = tq._align_known_lyrics_to_vocals(tmp_wav, "Hello bard", language="en")

        self.assertIn("[00:01.25]", out)
        self.assertIn("<00:01.25> Hello", out)
        self.assertIn("<00:01.75> bard", out)

    def test_loudness_lufs_regex_ignores_braces_in_metadata(self):
        """Regression test for #229: metadata containing {Live} must not break JSON extraction."""
        fake_stderr = (
            "Input #0, wav, from 'Song {Live}.wav':\n"
            "[Parsed_loudnorm_0 @ 0x1] {\n"
            '\t"input_i" : "-20.00",\n'
            '\t"input_tp" : "-3.00"\n'
            "}\n"
        )
        fake_proc = types.SimpleNamespace(stderr=fake_stderr, stdout="", returncode=0)
        with mock.patch.object(tq, "_find_ffmpeg_bin", return_value="ffmpeg"), \
             mock.patch("subprocess.run", return_value=fake_proc):
            gain = tq.measure_audio_loudness_lufs(REPO_ROOT / "package.json")
        self.assertEqual(gain, 2.0)  # -14 - (-20) = +6, capped by true peak -1 - (-3) = +2.0 dB


class TestOmrImportHelpers(unittest.TestCase):
    def test_emit_status_emits_valid_json(self):
        buf = io.StringIO()
        with mock.patch("sys.stdout", buf):
            omr_import.emit_status("recognizing", 42, "Scanning page 1", page=1, total_pages=2)
        out = buf.getvalue().strip()
        self.assertTrue(out.startswith("[OMR_STATUS]"))
        payload = json.loads(out[len("[OMR_STATUS]"):].strip())
        self.assertEqual(payload["stage"], "recognizing")
        self.assertEqual(payload["percent"], 42)
        self.assertEqual(payload["page"], 1)


if __name__ == "__main__":
    unittest.main()
