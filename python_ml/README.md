# College of Keys — Decoupled Python ML Pipeline

This directory contains the standalone Python CLIs (`transcribe_quest.py` and `omr_import.py`) that power **The Quest Board**, **Audio & Lyrics Pipeline Pro**, and **PDF/Image Sheet-Music OMR** for **College of Keys**.

Keeping these pipelines decoupled from the Electron binary prevents bundling multi-gigabyte ML/audio libraries into the desktop app while allowing seamless integration via the watched `../Imports/` folder.

---

## Pipelines & Features

1. **YouTube & Local Audio Extraction (`yt-dlp` + `ffmpeg`)**:
   - Downloads audio from any YouTube URL (or converts local `.wav`/`.mp3`/`.flac`/`.ogg`/`.m4a` files).
   - Preserves a synced `.wav` backing track alongside the generated `.mid` and `<Base>.bundle.json` sidecar in `../Imports/`.
   - Measures EBU R128 loudness (`-14 LUFS` target, `-1.0 dBTP` ceiling) and persists `loudnessGainDb` on the bundle sidecar.
2. **Multi-Engine Polyphonic Audio-to-MIDI Transcription (`transcribe_quest.py`)**:
   - `--mode piano-cover|full-song` — Piano Cover or Full-Song Piano Arrangement.
   - `--engine basic-pitch|transkun|auto` — Tier 1 fast ONNX `basic-pitch` (default) or optional Tier 1B `Transkun V2` solo-piano Transformer (`requirements-transkun.txt`, requires PyTorch), with automatic fallback to `basic-pitch` or the built-in polyphonic spectral transcriber.
   - `--full-song-pipeline auto|demucs-crepe|basic-pitch` — Optional Demucs 4-stem (`htdemucs`) + CREPE (`torchcrepe`, Viterbi + 170ms vibrato smoothing, falling back to `librosa.pyin`) vocal melody extraction + CQT chroma Left-Hand chords (`requirements-full-song.txt`).
   - `--split-stems` & `--audio-only` — 6-stem AI play-along separation (`htdemucs_6s`, with spectral/transient fallback) or backing/stem-only bundle downloads without MIDI transcription.
3. **Audio & Lyrics Pipeline Pro (`requirements-pro.txt`)**:
   - `--vocal-sep-preset default|uvr-karaoke|roformer` — Optional UVR Karaoke Lead/Backing split or Mel-Band RoFormer (`audio-separator`) high-accuracy vocal separation.
   - `--dereverb-vocals` — Optional pre-CREPE vocal de-reverberation (`audio-separator`) for cleaner pitch contours.
   - `--lyrics-file <path>` & `--lyrics-lang <iso>` — Forced alignment of known plain lyrics against `vocals.wav` via `stable-ts` (CUDA → CPU fallback), alongside the 3-tier synced `.lrc` cascade (LRCLIB → YouTube `.json3`/`.vtt` → `faster-whisper`).
4. **PDF / Image Sheet-Music OMR (`omr_import.py`)**:
   - Converts sheet-music PDFs (`pypdfium2`) and images into MusicXML via `homr`, emitting `[OMR_STATUS]` JSON progress lines and stitching multi-page scores automatically.
5. **Zero-Config `--self-test` Mode**:
   - Synthesizes a 22,050 Hz mono polyphonic test audio recording (`Arcane_ML_Transcription_<timestamp>.wav`), transcribes it into a two-hand `.mid` file, and drops both into `../Imports/` so the running Electron app's Grimoire watcher ingests them immediately.
6. **Structured JSON Progress Stream (`[QUEST_STATUS]` / `[OMR_STATUS]`)**:
   - Emits real-time JSON status lines on `stdout` for the in-app **Quest Board** and **OMR Import** progress bars.

---

## Quick Start

### 1. First-Time Setup (Windows — creates `python_ml/.venv`, prefers Python 3.10–3.12)
```powershell
.\python_ml\setup_ml_env.bat
```

### 2. Optional Pro & High-Accuracy Extras (inside `python_ml/.venv`)
```powershell
# High-Accuracy Solo Piano (Transkun V2)
pip install -r python_ml/requirements-transkun.txt

# Full-Song Demucs + CREPE Vocal Melody & Harmony
pip install -r python_ml/requirements-full-song.txt

# Audio & Lyrics Pipeline Pro (Mel-Band RoFormer, De-Reverb, stable-ts, faster-whisper)
pip install -r python_ml/requirements-pro.txt
```

### 3. Run the Polyphonic Audio-to-MIDI Self-Test
```powershell
.\python_ml\run_transcriber.bat --self-test
```

### 4. Transcribe a YouTube URL or Local Audio File into `Imports/`
```powershell
.\python_ml\run_transcriber.bat "https://www.youtube.com/watch?v=YOUR_VIDEO_ID"
.\python_ml\run_transcriber.bat "path\to\song.wav" --title "Custom Tavern Song" --split-stems
```

### 5. Run Python Unit Tests
```bash
python3 tests/python_ml.test.py -v
```

