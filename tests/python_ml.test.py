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

    def test_align_known_lyrics_round_trips_unicode_through_js_parser(self):
        """Regression test for #198 (from PR #255): Unicode enhanced LRC round-trips through parseEnhancedLrcText."""
        import subprocess
        fake_result = types.SimpleNamespace(segments=[
            types.SimpleNamespace(start=1.20, words=[
                types.SimpleNamespace(start=1.25, word=" Luz"),
                types.SimpleNamespace(start=1.62, word=" cálida"),
            ]),
            types.SimpleNamespace(start=2.5, words=[], text=" canción azul "),
        ])
        fake_sw = types.ModuleType("stable_whisper")
        fake_model = mock.Mock()
        fake_model.align.return_value = fake_result
        fake_sw.load_model = mock.Mock(return_value=fake_model)

        tmp_wav = REPO_ROOT / "package.json"
        with mock.patch.dict(sys.modules, {"stable_whisper": fake_sw}), \
             mock.patch("importlib.util.find_spec", return_value=object()):
            lrc = tq._align_known_lyrics_to_vocals(tmp_wav, "Luz azul", language="es")

        self.assertEqual(lrc, "[00:01.25] <00:01.25> Luz <00:01.62> cálida\n[00:02.50] canción azul\n")
        fake_sw.load_model.assert_called_once_with("base", device="cuda")
        fake_model.align.assert_called_once_with(str(tmp_wav), "Luz azul", language="es")
        subprocess.run(
            [
                "node",
                "-e",
                "const assert = require('node:assert/strict');"
                "const { parseEnhancedLrcText } = require('./lyrics-fetcher');"
                "const lines = parseEnhancedLrcText(require('node:fs').readFileSync(0, 'utf8'));"
                "assert.equal(lines.length, 2);"
                "assert.deepEqual(lines[0].words.map(w => w.text), ['Luz', 'cálida']);"
                "assert.equal(lines[1].text, 'canción azul');",
            ],
            cwd=REPO_ROOT,
            input=lrc,
            text=True,
            check=True,
        )

    def test_align_known_lyrics_retries_backend_error_once_on_cpu(self):
        """Regression test for #198 (from PR #255): backend error on CUDA retries once on CPU."""
        fake_sw = types.ModuleType("stable_whisper")
        fake_model = mock.Mock()
        fake_model.align.side_effect = [
            RuntimeError("CUDA unavailable"),
            types.SimpleNamespace(segments=[types.SimpleNamespace(start=3, text="voz")]),
        ]
        fake_sw.load_model = mock.Mock(return_value=fake_model)

        tmp_wav = REPO_ROOT / "package.json"
        with mock.patch.dict(sys.modules, {"stable_whisper": fake_sw}), \
             mock.patch("importlib.util.find_spec", return_value=object()):
            out = tq._align_known_lyrics_to_vocals(tmp_wav, "voz", language="auto")

        self.assertEqual(out, "[00:03.00] voz\n")
        self.assertEqual([c.kwargs["device"] for c in fake_sw.load_model.call_args_list], ["cuda", "cpu"])

    def test_align_known_lyrics_does_not_retry_formatting_failure(self):
        """Regression test for #198 (from PR #255): formatting error logs warning and does not retry on CPU."""
        fake_sw = types.ModuleType("stable_whisper")
        fake_model = mock.Mock()
        fake_model.align.return_value = types.SimpleNamespace(
            segments=[types.SimpleNamespace(start=float("inf"), text="voz")]
        )
        fake_sw.load_model = mock.Mock(return_value=fake_model)

        tmp_wav = REPO_ROOT / "package.json"
        with mock.patch.dict(sys.modules, {"stable_whisper": fake_sw}), \
             mock.patch("importlib.util.find_spec", return_value=object()), \
             mock.patch.object(tq, "log_status") as mock_log:
            out = tq._align_known_lyrics_to_vocals(tmp_wav, "voz", language="auto")

        self.assertEqual(out, "")
        fake_sw.load_model.assert_called_once_with("base", device="cuda")
        self.assertTrue(any("format" in str(c).lower() for c in mock_log.call_args_list))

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

    def test_explicit_lyrics_file_overwrites_lrc_and_warns_when_stable_ts_missing(self):
        """Regression test for #273 & #285: explicit --lyrics-file overwrites stale .lrc and emits a clear warning."""
        import tempfile
        with tempfile.TemporaryDirectory() as td:
            lrc_path = Path(td) / "song.lrc"
            lrc_path.write_text("[00:01.00] Stale cached line\n", encoding="utf-8")
            fake_wav = Path(td) / "vocals.wav"
            fake_wav.write_bytes(b"RIFF")
            buf = io.StringIO()
            with mock.patch("sys.stdout", buf), \
                 mock.patch("importlib.util.find_spec", return_value=None):
                res = tq.fetch_synced_lyrics_for_import(
                    title="Test",
                    output_lrc_path=lrc_path,
                    vocals_wav=fake_wav,
                    known_lyrics_text="Fresh custom lyric line",
                    lyrics_lang="en",
                )
            self.assertEqual(res, lrc_path)
            self.assertEqual(lrc_path.read_text(encoding="utf-8"), "Fresh custom lyric line")
            self.assertIn("stable-ts", buf.getvalue())

    def test_setup_ml_env_bat_has_delayed_expansion_and_quoted_pip_specs(self):
        """Regression test for #282: setup_ml_env.bat must use EnableDelayedExpansion and quote all >= specs."""
        bat_text = (REPO_ROOT / "python_ml" / "setup_ml_env.bat").read_text(encoding="utf-8")
        self.assertIn("setlocal EnableDelayedExpansion", bat_text)
        self.assertIn('"!BASE_PYTHON!"', bat_text)
        for line in bat_text.splitlines():
            if "pip install" in line and ">=" in line:
                # Every >= token must be inside double quotes so cmd.exe does not redirect stdout
                unquoted = re.sub(r'"[^"]*"', "", line)
                self.assertNotIn(">=", unquoted, f"Unquoted >= found in pip line: {line}")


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

    def test_stitch_musicxml_pages_pads_missing_parts_with_rests(self):
        """Regression test for #287: missing part on page 2 gets rest measure(s) so page 3 stays aligned."""
        import tempfile
        import xml.etree.ElementTree as ET
        p1_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<score-partwise version="3.1">'
            '<part id="P1"><measure number="1"><note><rest/></note></measure></part>'
            '<part id="P2"><measure number="1"><note><rest/></note></measure></part>'
            '</score-partwise>'
        )
        p2_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<score-partwise version="3.1">'
            '<part id="P1"><measure number="1"><note><rest/></note></measure></part>'
            '</score-partwise>'
        )
        p3_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<score-partwise version="3.1">'
            '<part id="P1"><measure number="1"><note><rest/></note></measure></part>'
            '<part id="P2"><measure number="1"><note><rest/></note></measure></part>'
            '</score-partwise>'
        )
        with tempfile.TemporaryDirectory() as td:
            f1, f2, f3 = Path(td) / "p1.xml", Path(td) / "p2.xml", Path(td) / "p3.xml"
            f1.write_text(p1_xml, encoding="utf-8")
            f2.write_text(p2_xml, encoding="utf-8")
            f3.write_text(p3_xml, encoding="utf-8")
            warnings = []
            stitched = omr_import.stitch_musicxml_pages([f1, f2, f3], warnings)
            root = ET.fromstring(stitched)
            parts = root.findall("part")
            self.assertEqual(len(parts[0].findall("measure")), 3)
            self.assertEqual(len(parts[1].findall("measure")), 3)
            self.assertTrue(any("part 2" in w for w in warnings))

    def test_normalize_estimated_bpm_octave_folds_extremes(self):
        """Regression test for #272: slow ballad BPMs are preserved and >165 BPM octave-folds down."""
        import transcribe_quest
        self.assertEqual(transcribe_quest._normalize_estimated_bpm(200.0), 100)
        self.assertEqual(transcribe_quest._normalize_estimated_bpm(180.0), 90)
        self.assertEqual(transcribe_quest._normalize_estimated_bpm(63.0), 63)
        self.assertEqual(transcribe_quest._normalize_estimated_bpm(40.0), 80)
        self.assertEqual(transcribe_quest._normalize_estimated_bpm(None), 120)
        self.assertEqual(transcribe_quest._normalize_estimated_bpm(float("nan")), 120)


if __name__ == "__main__":
    unittest.main()
