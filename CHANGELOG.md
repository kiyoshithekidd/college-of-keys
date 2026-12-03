# Changelog

All notable changes, phase completions, and architectural updates to **College of Keys** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

---

## [1.16.4] - 2026-12-03

### Fixed
- **Forced-Alignment LRC Formatting Guard & Offline Tests (`#198`, PR #305):** Wrapped enhanced-LRC serialization in `python_ml/transcribe_quest.py` `_align_known_lyrics_to_vocals()` with `try/except (TypeError, ValueError, OverflowError)`, filtered blank word tokens before picking the line timestamp, checked `word.start is None` explicitly, and added 3 offline regression tests to `tests/python_ml.test.py` (Unicode `parseEnhancedLrcText` Node round-trip, single CUDA→CPU retry, and no CPU retry on formatting error; co-authored with `@cloudgpuapp`).
- **Keyless MusicXML Explicit C Major Default (`#246`, PR #305):** Emitted explicit `{ ticks: 0, fifths: 0, mode: 'major', vfKeySpec: 'C' }` metadata in `musicxml-converter.js` when a MusicXML score omits `<key>`, treated keyless MusicXML metadata as explicit C major (`keyIsEstimated = false`) in `notation-engine.js` `buildScoreData()`, and added a regression test in `tests/regression.test.js` (co-authored with `@AidenChan2025`).
- **Dead CSS & Audition Early-Abort Cleanup (`#246`, PR #305):** Removed unused `.grimoire-empty`, `.grimoire-footer`, `.grimoire-footer code`, and `.quest-bounties-heading` rules from `styles.css` (preserving `.quest-stage-pill.stage-complete`, which is used dynamically by `setQuestStageUI('complete', ...)`), and cleared `.is-auditioning` / `.is-armed` on the early-abort path in `modules/audio-engine.js` (co-authored with `@AidenChan2025`).

## [1.16.3] - 2026-12-02

### Fixed
- **Metronome Sync, Beat 1 Count-In & ML Tempo Estimation (`#272`):** Updated `findMetronomeClicksInWindow` (`highway-practice-tools.js`) to include Beat 1 on the initial count-in frame and align song-body clicks to `beatOriginSec` (`currentSong.audioOffsetSec || 0`), and added `_normalize_estimated_bpm()` in `python_ml/transcribe_quest.py` to octave-fold `> 165 BPM` estimates down so slow ballads no longer lock to `200 BPM`.
- **Default Metronome Click Off & Bar 2 Toggle (`#274`):** Defaulted `playbackState.metronomeClickEnabled` to `false` on boot, added a Bar 2 `#btn-metronome-toggle` pill synced with `#toggle-metronome-click`, and auto-suppressed audible metronome clicks in Karaoke Mode and Listen Only (`auto-both`).
- **Arcane Drills Completion Idempotency (`#291`):** Added `completionAwarded` guard in `modules/arcane-drills-ui.js` so finishing a drill only awards XP and increments `completedCount` once across trailing hits.
- **Campaign, Setlist & Tier Parsing Integrity (`#293`):** Resolved `resolveCampaignVenueCheck` when a mid-song d20 roll had already settled without finalizing campaign progress, gated `activeSetlistState.totalXpEarned` strictly on `activeSetlistState?.active`, refreshed the setlist UI after `outcome.bonusXp`, and guarded `null`/`undefined`/`''` `difficultyIndex` values in `parseCampaignTierIndex` and `parseCollegeTierIndex`.
- **Drum/Bass MIDI Hygiene & Live Audio Pitch Range (`#295`):** Excluded GM Splash Cymbal `55` from Closed Hi-Hat (`instrument-input.js` & `midi-hygiene.js`), made bass note sorting strictly transitive, preserved `rawDuration` in `renderer.js` so `< 45ms` ghost-note filtering works in `cleanPlayableHandNotes`, and increased live audio pitch `analyser.fftSize` to `4096` for Bass `E1`/`F1`.
- **Score Mode Chord Banner & D Minor Key Signature (`#297`):** Updated `notation-engine.js` `buildKeySigMap()` so `"D minor"` normalizes to `"Dm"` instead of `"D minorm"`, and added `updateChordBannerHUD(playbackState.currentTime)` to Score Mode rendering in `modules/highway-renderer.js`.
- **External Input Lifecycle & Studio Monitor Bleed Guard (`#299`):** Removed `studio monitor` from `headphonesDetected` in `instrument-input.js`, added `liveAudioInputSeq` async race guard and MIDI status pill restoration in `renderer.js`, and released held `gamepadHeldMidis` / `activeAudioMidiNote` on mode or Karaoke switches.
- **Grimoire Preview Cleanup & Async Test Hygiene (`#300`):** Wrapped `startRecordingPreview()` setup in `try/catch` calling `stopPreview()` and `onError()` on failure (`grimoire-preview.js`), made `record()` async in `tests/regression.test.js`, and added `addEventListener`/`removeEventListener` to `FakeAudio`.

## [1.16.2] - 2026-12-02

### Fixed
- **Settings Audio Sync & Latency Wizard (`#288`):** Stopped active `latencyWizardState` inside `closeSettingsModal()`, and closed `#settings-modal` + dismissed `#tavern-main-menu` before opening `#audio-sync-popover` from `#btn-settings-open-sync`.
- **Z-Index `Escape` Ordering, Grimoire Shortcuts & Settings ARIA Tablist (`#289`):** Sorted visible `.modal-backdrop` elements by computed `z-index` on `Escape` so stacked high-z-index modals (`#import-save-confirm-modal`, `#boo-off-modal`, `#performance-check-modal`) close first, added `!e.ctrlKey && !e.metaKey && !e.altKey` and OMR modal guards to Grimoire `A`/`D` page flips, and added `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation to Settings tabs.
- **Tavern Career Quick-Launch Pills & Toggle Text (`#290`):** Guarded `tavernBardCard`'s `keydown` handler with `e.target === tavernBardCard` so `Enter`/`Space` on Career pills activates the focused pill instead of opening Bardic Annals, switched `.tavern-career-quick-row` to a responsive auto-fit grid with normalized icon sizing, and fixed `#btn-toggle-bard-details` toggle copy to `'▾ XP & Streak'` / `'▴ Hide XP & Streak'`.
- **Bar 1 Craft Pill, Progress Reset & Background Toast (`#292`):** Cleared `activeQuestChildProcess` before `updateQuestQueueUI()` in `launchNextQueuedJobIfAny()`, hid `#hud-quest-bg-pill` on errored/terminal states, reset `questLastProgressPct = 0` per job, and checked `grimoireSourcingModal` instead of `questBoardModal` for background completion toasts.
- **Local Import Dismiss, Highway Off-Vocals Exit & Tavern Focus (`#294`):** Closed `#grimoire-sourcing-modal`, `#grimoire-spellbook-modal`, and `#tavern-main-menu` on local file import, exited Karaoke Mode back to `'highway'` when switching `#highway-instrument-select` off `instrument-vocals`, reset `previousSpellbookOrigin` on Spellbook load, and preserved Tavern focus when closing Tavern modals.
- **Wait/Rhythm Sync, `aria-pressed` & Bar 1 Diagnostics (`#296`):** Synced `rhythmMode = false` and `syncPracticeTimingModeUI()` in `applyPracticeMode('preview')` and `startInteractiveTutorial()`, maintained `aria-pressed` on `#btn-wait-mode`, and switched `#active-notes-display` to block `text-overflow: ellipsis` so long chords don't clip symmetrically.
- **Modal, CSS & Spellbook Module Hygiene (`#298`):** Removed dead `.tavern-corner-settings-btn` and `#tavern-streak-calendar-card` CSS, updated stale `"Quest Board"` copy to `"Add & Craft Spell"`, added backdrop click-to-close on `#omr-review-modal`, `#setlist-modal`, and `#lyric-paste-modal`, switched `#btn-close-settings` to `.modal-close-btn`, removed duplicate `tavern-btn` class, dismissed Tavern on `"⚔ Take the Stage"`, and injected `PREVIEW_DURATION_SEC`, `spellbookBundleStrip`, `getMidiCleanupGlobalEnabled`, and `clampAudioOffsetSec` via `ctx` in `modules/spellbook-ui.js`.

---

## [1.16.1] - 2026-12-02

### Fixed
- **Windows ML Setup Script (`#282`):** Added `setlocal EnableDelayedExpansion` (switching `%BASE_PYTHON%`/`%ERRORLEVEL%` to `!BASE_PYTHON!`/`!ERRORLEVEL!` inside parenthesized blocks) and quoted all `>=` pip version specifiers in `python_ml/setup_ml_env.bat` so fresh Windows installs succeed without creating garbage `=2024.8.6` redirect files.
- **Safe Transcription Rollback (`#283`):** Tracked `created_backing_path` separately from pre-existing local audio sources in `python_ml/transcribe_quest.py` so rollback never deletes the user's original local audio file in `Imports/`, and recorded `created_stems_dir` prior to 6-stem separation so mid-separation failures/cancellations clean up partial `*_stems/` folders.
- **Mel-Band RoFormer & Pre-CREPE De-Reverb (`#284`):** Added `stems_dir.mkdir(parents=True, exist_ok=True)` in `try_separate_vocals_roformer()` to prevent `FileNotFoundError`, preferred `vocals_lead` as the de-reverb input, and avoided assigning `_vocals_for_pitch` when de-reverb is a no-op so harmony vocals never shadow `vocals_lead`.
- **Lyrics File Overwrite, Warnings, Language & Atomic MIDI Staging (`#273`, `#285`):** Emitted clear `[QUEST_STATUS]` warnings when `--lyrics-file` cannot run `stable-ts` forced alignment, allowed explicit `--lyrics-file` to overwrite stale `.lrc` files, propagated `--lyrics-lang` into Tier 2 YouTube subtitles and Tier 3 `faster-whisper`, and staged `.mid` output in `tmp_dir` until `.lrc` and `.bundle.json` are written so Electron's watcher loads complete songs.
- **Grimoire Hydration, Overwrites, Duplicate `songId` & Stem-Only Spellbook (`#286`):** Guarded `null` `backingAudioPath` in `modules/spellbook-ui.js`, persisted `stems`/`sidecarPath` in `persistGrimoireIndex()`, synced `stems`/`loudnessGainDb` on `sameDiskFile`, fingerprinted file mtimes/sizes in `scanWatchedDirectories()` to catch in-place overwrites, included `.lrc`/`.bundle.json` in delete cleanup, prevented `saveBundleRecord()` from stealing live duplicate-`songId` bundles, cleared stems on explicit Clear Audio, and captured `--audio-only` `loudnessGainDb`.
- **Multi-Page OMR Stitching & Error Diagnostics (`#287`):** Padded missing/short parts with whole-measure rests in `stitch_musicxml_pages()` (`python_ml/omr_import.py`) to keep multi-part alignment intact across pages, and surfaced actual `[OMR_STATUS]` error messages / `stderr` in `renderer.js` instead of the initial placeholder status text.

---

## [1.16.0] - 2026-12-02

### Fixed
- **Missing Karaoke Vocal Pitch Bars & Syllables (`#271`):** Normalized out-of-order LRCLIB word timestamps monotonically per line, synthesized guide vocal pitch bars in `spell-singing.js` whenever a word-synced `.lrc` word lacks a matching `Stem: Vocals` note so every sung word has a visible bar and label, and tightened `extract_vocal_melody_crepe()` in `python_ml/transcribe_quest.py` (`110ms` smoothing, lower soft-syllable RMS gate) for future imports.
- **Tap-to-Sync Playback Deadlock & Spacebar Repeat (`#275`):** Exempted `isTapSyncTabActive()` from `isAnyModalOpen()` in `startPlayback()` so users can Play/Pause audio while `#lyric-paste-modal` is open, and guarded Spacebar taps with `!e.repeat`.
- **Karaoke Key Shift for Single-File Audio, MIDI-Only & Capo (`#276`):** Fixed `Object.keys(stemAudioEls).length > 0` in `modules/audio-engine.js` so single-file `backingAudioEl` routes through `PitchShiftBus`, transposed MIDI-only Karaoke accompaniment in `processSongAudioTriggers()`, and applied `currentSong.transposeSemitones` (Capo) to mapped vocal chart notes.
- **Rap / Spoken Freestyle RMS Scoring & Scorer Margin Clamp (`#277`):** Passed `{ midiFloat: null, rms }` into `scorer.recordFrame()` when YIN pitch detection returns `null` so Rap (`F`/`G`) bars score on voice activity, and clamped `findTargetNoteAtTime()` `endMargin` against `next.time - 0.005`.
- **Teleprompter & Auto-Zoom Lag + UltraStar Word Spacing (`#278`):** Capped `getActivePhraseIndices()` and `renderSpellSingingStage()` linger windows against `nextPhrase.startTime - 0.02` so back-to-back LRC lines switch crisply, and preserved trailing spaces on UltraStar `.txt` syllable lines in `txt-vocal-chart.js`.
- **Vocal Stem Mute/Solo, Reset Mix & Backing Band Restore (`#279`):** Restored vocal stem gains and `midSideVocalProcessor` on Backing Band `OFF → ON`, updated `renderStemMixerUI()` to recognize discrete `vocals_lead`/`vocals_backing` stems, and exempted `'vocals'` from auto-muting in `resetStemMixToDefault()`.
- **LUFS Loudness GainNode + PitchShift Compatibility & Cleanup (`#280`):** Stored and cleanly disconnected `_loudnessSourceNode` + `_loudnessGainNode` on song unload/switch, applied makeup gain on initial song load and stems, and shared the existing loudness Web Audio node with `PitchShiftBus` via `customSourceNode` to prevent `InvalidStateError`.
- **Karaoke Wait/Rhythm Sync, Hidden Piano Guard & Seek/Loop Reset (`#281`):** Guarded `evaluateStrikeZoneInput()` in Karaoke Mode, prevented `setWaitModeEnabled(true)` / `btnRhythmMode` from enabling Wait Mode in Karaoke, and added `scorer.resetFromTime(songTime)` on backward scrubber seeks and rehearsal loop wraps.

---

## [1.15.1] - 2026-12-01

### Fixed
- **Startup song & Continue Practice (`#265`):** Updated `tryAutoLoadWorkspaceMidi()` in `renderer.js` to restore `bardProfile.lastSongPath` first, then scan `Imports/` and the project root, and fall back to the Built-In Demo Spell instead of auto-loading `Midi Test Files/John_Legend_All_Of_Me.mid`.
- **Tavern Title Screen symmetry (`#266`):** Restored `#btn-menu-settings` as the bottom-right **Tuning Corner / Audio & Keys** card (`.station-tuning`) mirroring **How to Play** on the bottom-left while still opening the centered 4-tab `#settings-modal` over the Tavern.
- **Vocal Lead auto-switches to Karaoke Mode (`#267`):** Selecting `instrument-vocals` (`🎤 Vocal Lead Highway`) in `#highway-instrument-select` now automatically switches the stage view to `'karaoke'`.
- **Typing `A`/`D` inside Add & Craft Spell inputs (`#269`):** Moved the text-input guard above the Grimoire `ArrowLeft`/`A`/`ArrowRight`/`D` page-flip shortcut and guarded it against open `#grimoire-sourcing-modal` / `#settings-modal` overlays so typing song titles never flips Grimoire pages in the background.
- **Background Craft pill, Bar 1 overlap & centered 3rd row (`#270`):** Preserved `questLastBadgeText` and hid `#hud-quest-bg-pill` cleanly on completion, constrained pill/banner overflow + hid `.bard-career-xp` at `<=1460px` to prevent Bar 1 overlap, and centered `.highway-routing-controls` when `#spell-scroll-bar` wraps onto a 3rd row.

---

## [1.15.0] - 2026-12-01

### Changed
- **Song Sourcing Moved into The Grimoire (`#260`):** Relocated **Clean Song Bundle** (`MIDI / Sheet + Audio`), **AI Audio-to-MIDI Transcribe**, and **External Bardic Archives** into a dedicated `#grimoire-sourcing-modal` (`✨ Add & Craft Spell`) launched from The Grimoire's `✨ Add / Transcribe` header button, empty-tier CTA, and `🔗 Pair Audio` action—leaving **The Quest Board** (`#quest-board-modal`) cleanly focused on **Today's Tavern Bounties**.
- **4-Tab `Audio & Keys` Settings Modal & Live Bar 1 Diagnostics (`#261`):** Converted `#settings-popover` into a centered 4-tab modal (`#settings-modal`: *Audio & Synth* | *MIDI & Instruments* | *Highway & Gameplay* | *Save & Data*), moved live `CC64` Sustain and `Active Glyphs` readouts into Bar 1 (`#tavern-header`), and fixed `#btn-menu-settings` on the Tavern Title Screen so opening Settings no longer kicks the user onto the Song Highway.
- **Keep Tavern Visible Behind Hub Modals (`#262`):** Stopped hiding `#tavern-main-menu` when opening **The Grimoire** or **The Quest Board** from the Title Screen.
- **Unified `Wait | Rhythm` Toggle & Surfaced Tavern Career Modes (`#263`):** Grouped `#btn-wait-mode` and `#btn-rhythm-mode` into a compact `#practice-play-mode-segmented` pill in Bar 2, surfaced **Bard Colleges**, **Campaign Tour**, and **Arcane Drills** into an always-visible `.tavern-career-quick-row` on `#tavern-bard-card`, and moved **Audio & Keys** to a sleek top-right corner utility pill (`.tavern-corner-settings-btn`) on the Tavern Title Screen.

### Tests
- Added the `tavernAndStageUxPolish` Electron DOM regression check in `tests/regression.test.js` covering `#260`–`#263`.

---

## [1.14.0] - 2026-12-01

### Changed
- **Eliminated duplicate `vendor/` bundles (`#227`):** Deleted `vendor/Tone.js` and `vendor/Midi.js` and pointed `index.html` directly at `./node_modules/tone/build/Tone.js` and `./node_modules/@tonejs/midi/build/Midi.js`.
- **Practice Mode hand picker icons:** Replaced the `🤚`/`左手` glyphs in `#practice-mode-select` (`index.html`) with `👉` (Right Hand) and `👈` (Left Hand) so options render cleanly across Windows `<select>` dropdowns.
- **Documentation & tracking refresh (`#247`):** Updated `README.md` (added `v1.14.0` status, updated `22` `localStorage` keys & `5` `modules/`, added `requirements-pro.txt` + `python_ml/.venv` + `--unit-only` instructions, listed all 13 test files, and updated hand picker icons), refreshed `python_ml/README.md` (`omr_import.py`, Pro CLI flags, accurate `--self-test`), updated `context.md`, fixed Level 40 Piano title (*Grand Skald*) in `Gemini.md`, updated `progress.md`, and committed `docs/codebase-sweep-findings.md` with an all-closed audit summary.

### Performance
- **Spell Highway 60 FPS canvas optimization (`#241`):** Batched measure and beat grid lines into 2 compound paths in `modules/highway-renderer.js`, replaced the fixed `8.0s` lookbehind with precomputed `track1MaxDuration` / `track2MaxDuration`, replaced per-frame mote RGBA template strings with `ctx.globalAlpha`, cached `strikeGrad` by key, and returned a frozen `IDLE_DRILL_HIGHLIGHTS` object from `getDrillKeyHighlights()` in `modules/arcane-drills-ui.js`.
- **Vocal Pitch Highway 60 FPS optimization (`#242`):** Replaced per-note Golden `ctx.shadowBlur = 10` in `spell-singing.js` with a lightweight two-pass gold halo stroke, cached background and playhead gradients by canvas height, and binary-searched `firstVisIdx` for visible vocal notes.
- **Atomic Song Bundle persistence & debounced Vocal Mix (`#243`):** Switched `saveBundlesStore()` in `song-bundle.js` to atomic `.tmp` + `fs.renameSync` writes, debounced live Vocal Mix slider `persistCurrentSongCalibration()` calls by `200ms` in `renderer.js`, and flushed pending writes in `beforeunload`.

### Fixed
- **3D d20 canvas sizing, dead code & light disposal (`#251`):** Clamped `renderer.domElement.style.maxWidth = '100%'` and `height = 'auto'`, removed the unreachable `if (reducedMotion) { fastSettle(); }` branch, and added `rimLight.dispose()` in `d20-roller.js`.
- **Dead wrappers & CSS/Notation/MusicXML polish (`#240`, `#246`):** Removed dead `updatePerformanceModalCampaignUI` and `openSongBundleModal` wrappers from `renderer.js`; fixed `popover-Subtle` -> `popover-subtle` and `tavern-btn-secondary` -> `tavern-btn` in `index.html`; fixed `.inspiration-banner.charged` -> `.inspiration-banner.ready, .inspiration-banner.active` in `styles.css`; toggled `.is-auditioning` / `.is-armed` in `modules/audio-engine.js`; cached `KeyManager` by `safeKey` in `notation-engine.js`; and emitted an explicit C-major key signature event on `<key>`-less MusicXML scores in `musicxml-converter.js`.

### Tests
- **Python ML, Main Process, d20 & PitchShift coverage (`#228`, `#245`):** Added `tests/python_ml.test.py` (testing `_format_lrc_ts`, `sanitize_filename`, `_align_known_lyrics_to_vocals`, `measure_audio_loudness_lufs`, and `omr_import.emit_status`), added `tests/d20-and-main.test.js` (testing `d20-roller.js` reduced-motion fallback and `main.js` IPC handlers), strengthened `PitchShiftBus` testing in `tests/karaoke-stage-ecosystem.test.js`, and updated `tests/run-tests.js` to defer `require('electron')`, support `--unit-only`, and execute both new suites automatically.

---

## [1.13.5] - 2026-12-01

### Fixed
- **Arcane Drills stage & playback lifecycle (`#207`):** Switched `stageViewMode` out of `'karaoke'` when opening Arcane Drills, and closed Arcane Drills automatically on `startPlayback()`, `setStageViewMode('karaoke')`, `showTavernMenu()`, and `loadSongFromBuffer()`.
- **Arcane Drills key-guide colors & chord window expiry (`#221`):** Fixed inverted `lockedInWait: Boolean(drillTarget.hit)` on white and black keys in `modules/highway-renderer.js` (so unhit keys render RH Gold / LH Blue and struck keys turn Emerald Green), and cleared expired `hitTargets` inside `getProgress(now)` in `arcane-drills.js`.
- **Timeline scrubber release (`#215`):** Reset `playbackState.isScrubbing = false` on `window` `mouseup` / `pointerup` / `pointercancel`, `songProgressSlider` `change`, and `window` `blur`.
- **Stem-only Audio Sync controls (`#223`):** Added `getSyncReferenceAudioPath(song)` in `modules/audio-engine.js` so **🔊 Audition 0:00**, **🎯 Mark Beat 1**, and **⚡ Auto-Align** work on stem-only Song Bundles, and badged stem-only bundles in `modules/spellbook-ui.js`.
- **Hardware MIDI Output overlapping Note Off (`#225`):** Keyed `activeNotes` by `(channel, note)`, sent a clean re-articulation `0x80` before `0x90` when `entry.count > 0`, and only transmitted `0x80` in `sendNoteOff()` when `entry.count` reaches `0`.
- **MusicXML entities, `<transpose>` & `.mxl` ZIP handling (`#226`):** Guarded `decodeXmlEntities()` against out-of-range/surrogate code points, applied `<attributes><transpose>` (`chromatic` + `octave-change * 12`) per part to `midiPitch`, and lazily inflated `.mxl` ZIP entries with a 64 MB cumulative safety cap and case-insensitive `rootPath` fallback.
- **Positive `loudnessGainDb` headroom above `0 dB` Master (`#230`):** Added `computeLinearLoudnessGain()` in `loudness-normalizer.js` and `applyBackingAudioVolumeWithGain()` in `renderer.js` using a Web Audio `GainNode` for makeup gain above `1.0`.
- **Bass Highway cluster deduplication (`#234`):** Folded bass pitches into `[36, 64]` before cluster sorting and checked `(track1Raw.length + track2Raw.length) > 0` so opening high-register bass dyads deduplicate cleanly.
- **Timing spread pill & compound-meter metronome (`#235`, `#236`):** Unified `computeTimingSummary()` and `#modal-timing-spread-pill` on `±45ms` for `Perfect`, preserved pickup-bar `m.number` in `extractTimelineSectionMarkers()`, and scaled `computeCountInDurationSec()` / `findMetronomeClicksInWindow()` by `4 / timeSigDenominator`.
- **OMR multi-part BPM override & 0-note `flaggedCount` (`#237`):** Applied `<sound tempo>` and `<per-minute>` replacements globally across all parts in `applyOmrOverridesToMusicXml()` and returned `flaggedCount: 0` on 0-note scores.

### Tests
- Added unit tests for `#221`, `#225`, `#226`, `#230`, `#234`, `#235`, `#236`, and `#237`, plus the `arcaneDrillsAndScrubGuards` Electron DOM check for `#207` and `#215` in `tests/regression.test.js`.

---

## [1.13.4] - 2026-12-01

### Fixed
- **Known-Lyrics Forced Alignment formatting (`#198`):** Fixed `_align_known_lyrics_to_vocals()` in `python_ml/transcribe_quest.py` to format `[mm:ss.xx]` line brackets and `<mm:ss.xx>` word tags without passing an invalid `angled=True` kwarg to `_format_lrc_ts()`, and narrowed the `cuda -> cpu` fallback `try/except` to model load & alignment.
- **Full-Song CREPE RoFormer & De-Reverb routing (`#199`):** Passed `vocal_sep_preset` and `dereverb_vocals` into `try_full_song_demucs_crepe_arrangement()` (running RoFormer/De-Reverb even when 6-stem separation is unchecked and feeding `_vocals_for_pitch` / `vocals_lead` to `extract_vocal_melody_crepe()`), and applied `--vocal-sep-preset roformer` inside `--audio-only --split-stems`.
- **Windows Python ML setup & requirements (`#200`):** Updated `python_ml/setup_ml_env.bat` to create `python_ml/.venv`, prioritized `Python 3.12 -> 3.11 -> 3.10 -> 3.13 -> 3.14` across `setup_ml_env.bat`, `run_transcriber.bat`, and `renderer.js`, installed core deps (`setuptools<81`) separately from optional `homr` with `%ERRORLEVEL%` + `import basic_pitch` verification, and added `faster-whisper>=1.0.0` to `python_ml/requirements-pro.txt`.
- **Quest Board FIFO queue flags, `--lyrics-file` UI & warning progress (`#212`):** Snapshotted `vocalSepPreset`, `dereverbVocals`, `lyricsLang`, and `lyricsFilePath` on queued jobs, added an optional **📄 Pick Lyrics (.txt/.lrc)** picker (`show-open-lyrics-dialog` IPC) wired to `--lyrics-file`, added `lyrics` / `converting_audio` stage labels, and prevented `warning` status lines from regressing the progress bar.
- **Process tree teardown & orphan cleanup (`#213`):** Added shared `killProcessTree()` for OMR cancel and `beforeunload`, registered `SIGTERM` handlers and `Popen` cleanup in `python_ml/omr_import.py` and `python_ml/transcribe_quest.py`, rolled back newly created `Imports/` WAVs and `*_stems/` folders when MIDI transcription fails, and persisted `stems` on MIDI/MusicXML Grimoire entries so archiving moves stem folders cleanly.
- **Song Bundle `--audio-only` queue handoff (`#214`):** Drained `questJobQueue` when `downloadYoutubeAudioOnlyForBundle()` settles and closed the 120ms inter-job lock race in `runQuestBoardTranscriber()`.
- **FFmpeg EBU R128 LUFS measurement (`#229`):** Passed `encoding="utf-8", errors="replace"` to FFmpeg `subprocess.run()`, tightened the JSON regex to `r'\{[^{}]*"input_i"[^{}]*\}'`, and measured `loudnessGainDb` on `--audio-only` runs.

### Added
- **Quest Board & Hall of Legends polish (`#248`):** Ring-buffered `appendQuestLogLine()` to 300 lines with `requestAnimationFrame` scroll coalescing, guarded hidden focus restoration in `closeHowToPlayModal()`, and excluded `+25 Chain Boost` runs (`usedDebugBoost`) from `isQualifyingLegendRun()`.
- **Tests:** Added unit test for `#248` (`usedDebugBoost`), Python verification for `#198`/`#229`, and the `questHardeningAndLyricsPicker` Electron DOM check for `#212`/`#248` in `tests/regression.test.js`.

---

## [1.13.3] - 2026-12-01

### Fixed
- **30-second Grimoire Piano MIDI previews (`#204`):** Fixed `extractPreviewNotesForGrimoireEntry()` in `modules/spellbook-ui.js` to read `demo.arrayBuffer` for Built-In Demo, `converted.midiArrayBuffer` for MusicXML/MXL, and `parseTxtVocalChart()` for `.txt` vocal charts; preserved numeric `midi` in `slicePreviewNotes()` (`grimoire-preview.js`) so Hardware MIDI Output plays audible notes.
- **Grimoire Recording Preview loudness normalization (`#222`):** Persisted `loudnessGainDb` onto Grimoire entries, passed the previewed `entry` into `getBackingVolume(entry)` (`grimoire-preview.js`), and parameterized `getBackingAudioVolumeFromSlider(targetSong)` in `renderer.js`.
- **Hall of Legends 80% note-coverage guard (`#205`):** Set `currentSong.totalNotes` in `assignSongTracksAndDifficulty()` and added a `track1Notes + track2Notes` fallback in `modules/performance-modal.js` so 1-note scrub runs cannot bypass `isQualifyingLegendRun()`.
- **Bard Colleges, Campaign difficulty sorting, Archmage's Trial & Headliner (`#206`):** Added numeric `index` to `calculateSpellDifficulty()` and `difficultyIndex` to Grimoire entries, parsed string `spellLevel` labels in `bard-colleges.js` and `bard-campaign.js`, and guarded `setlistCompleted` with `!activeCampaignVenueId`.
- **d20 early-close Bonus XP & Campaign Gig settlement (`#208`):** Called `fastSettle()` in `closePerformanceCheckModal()` when the d20 roller is still spinning so `onSettled` always awards Bonus XP and resolves Campaign Venue checks; tallied `outcome.bonusXp` into `activeSetlistState.totalXpEarned`.
- **Setlist vs. Campaign & Karaoke setlist progression (`#216`):** Cleared `activeCampaignVenueId` via `exitCampaignGig()` when starting a custom Setlist, kept Campaign Venue Gigs in piano/notation views, and opened `openPerformanceCheckModal()` on Karaoke completion during custom Setlists.
- **Folder watcher debouncing, cold-start cache & idle auto-load (`#217`):** Coalesced `fs.watch` events behind a 350ms debounce timer that defers during active playback, skipped redundant `scanWatchedDirectories()` work when directory/bundle `mtimeMs` and global hygiene haven't changed, hydrated unchanged metadata from `grimoire_library.json` on startup, and restricted `addedNewSpell` auto-load to idle state (`t <= 0.05`, no active Setlist/Campaign/Drill).
- **Tavern Menu drag-and-drop & song unload cleanup (`#218`):** Dismissed `#tavern-title-splash` / `hideTavernMenu()` and saved `bardProfile.lastSongPath` on playable file drops, and cleared `#highway-instrument-select`, `#timeline-section-markers`, `#hud-chord-banner`, `#hud-hit-error-pill`, Capo state, and `spellSingingState.vocalChart` in `unloadCurrentSongToEmptyState()`.
- **Lifecycle polish (`#249`):** Paused playback before `#import-save-confirm-modal`, cancelled the Spellbook page-flip timer on close + hoisted `path.resolve` above the song-list loop, and disposed idle `Tone.PitchShift` nodes at `0 st` while respecting external `sourceNode` ownership in `karaoke-pitch-shift.js`.

### Tests
- Added unit tests for `#204`, `#205`, `#206`, `#222`, and `#249`, plus the `grimoirePreviewAndRpgIntegrity` Electron DOM check in `tests/regression.test.js`.

---

## [1.13.2] - 2026-11-27

### Fixed
- **Grimoire `.txt` vocal chart ingestion (`#201`):** Replaced undefined `isGrimoireFavorite(songId, fileName)` with `grimoireFavorites.has(entryId)` so community `.txt` vocal charts appear in The Grimoire and Setlists instead of throwing `ReferenceError`.
- **Karaoke Wait Mode & MIDI-only accompaniment (`#202`):** Defined `setWaitModeEnabled(enabled)` (shared by the Wait Mode button and Karaoke entry/exit), saved and restored the player's Wait Mode preference on entering/leaving Karaoke, skipped piano Wait Mode gating and Arcade piano-miss expiry in `animationLoop()` while `stageViewMode === 'karaoke'`, and enabled automatic MIDI hand playback in `shouldAutoPlayHand()` for MIDI-only Karaoke songs.
- **`.txt` vocal chart `currentSong` schema, HUD resets & Spellbook tiering (`#203`):** Populated the complete `currentSong` schema (`rawTracks`, `backingBandTracks`, `foldedNotesCount`, `timeSignature`, `sustainSpans`, `sectionMarkers`, `totalNotes`, full `calculateSpellDifficulty()` object), guarded `assignSongTracksAndDifficulty()` on `.txt` charts, reset Rehearsal Loop / Spell Inspector / timeline markers / Capo / chord banner on `.txt` load, stored string `spellLevel` + accepted numeric `0..9` in `getSpellbookTierIndexForLevel()`, and validated `.txt` files via `inspectTxtVocalChartBuffer()` in `runSaveSongBundle()`.
- **LRCLIB oversized response Promise hang (`#224`):** Added a `settled` guard and `res.on('close', ...)` in `httpGetJson()` (`lyrics-fetcher.js`) and settled with `null` before `req.destroy()` so `🔍 Fetch Lyrics` never stalls on `> 2 MB` responses.
- **Tap-to-Sync timestamp rollover & 1-digit tenths (`#231`):** Rounded to total centiseconds first in `formatTapSyncTimestamp()` (`59.996s` → `[01:00.00]`) and parsed 1-digit fractional seconds as tenths in `parseEditableLyricLines()` (`[00:12.5]` → `12.50s`).
- **`.txt` Lyric Timing Sync offset & stack-safe min/max (`#232`):** Added `offsetSec` support in `buildVocalChartFromTxt()`, rebuilt `currentSong.txtVocalChart` when `lyricsOffsetSec` or duet voice changes, and replaced `Math.min/max(...arr)` spreads with iterative loops/reducers.
- **Lyric note assignment deduplication (`#233`):** Tracked assigned notes by object reference (`Set`) in `applyLrcOrLinesToNotes()` so both word-sync and line-sync branches guard against double-assigning notes with missing or non-sequential `.index`.

### Added
- **Tap-to-Sync full Undo snapshots (`#244`):** `nudgeLine()` and `reanchorFromLine()` now push full timestamp snapshots onto `undoStack` alongside `tapCurrentLine()`.
- **Drag-and-drop overlay copy (`#250`):** Updated `#global-drop-overlay` in `index.html` to mention `.txt` vocal charts, `.pdf`, and sheet images.
- **Tests:** Added unit tests for `#231`/`#244`, `#232`, and `#233`, plus the `karaokeTxtChartRobustness` Electron DOM check for `#201`, `#202`, and `#203`.

---

## [1.13.1] - 2026-11-27

### Fixed
- **MusicXML sub-1 BPM hang (`#196`):** Parsed `<sound tempo>` / metronome values are clamped to 15–400 BPM in `musicxml-converter.js`, and `getTempoPrefixTable()` guards against zero, so a tempo like `0.4` no longer freezes the renderer in `midi.toArray()`.
- **Bundle sidecar wipe (`#197`):** `saveBundleRecord()` now merges the on-disk `<Base>.bundle.json` sidecar (newer `updatedAt` wins per field) before writing, so partial saves such as the Karaoke Key Shift buttons no longer erase `stems`, `vocalMix`, `loudnessGainDb`, etc. `persistCurrentSongCalibration()` also saves `karaokeKeyShiftSemitones`.
- **Modal chrome (`#209`):** Added `.modal-card`, `.modal-header`, `.modal-header-left`, `.modal-title`, `.modal-subtitle` and `.tavern-input` rules so Bardic Annals, How to Play, Bard Colleges and Campaign modals get a card surface, scrolling and aligned headers, and OMR/Setlist inputs match the tavern theme.
- **Hidden confirm dialogs (`#210`):** `#import-save-confirm-modal` and `#boo-off-modal` now use `z-index: 1450` so they open above the Tavern Main Menu.
- **Test isolation (`#211`):** `npm test` runs with a temporary Electron `userData` dir, also backs up `grimoire_library.json`, and restores files in the fatal-error path.
- **Electron hardening (`#219`):** Added `will-navigate` and `setWindowOpenHandler` guards, registered permission handlers once, checked `isDirectory()` and handled `explorer.exe` spawn errors, and restricted `sheetMusicPath` to PDF / MusicXML / PNG / JPG / WebP (`isSafeSheetReferencePath`).
- **Repo hygiene (`#220`, `#238`, `#239`):** `.gitignore` ignores all of `Imports/`; fixed `var(--text-main)` and the missing `modalFadeIn` animation; synced `package-lock.json` to the package version; version defaults are read from `package.json` (`save-backup.js`, LRCLIB User-Agent); `start.bat` uses `setlocal`, checks `vexflow`/`electron`, and pauses on errors; refreshed `progress.md`.

### Tests
- Added unit tests for `#196` (extreme tempos finish quickly) and `#197` (sidecar fields survive a partial save).

---

## [1.13.0] - 2026-11-26

### Added
- **Known-Lyrics Forced Alignment & In-App Tap-to-Sync Lyric Editor (`#175`):**
  - Added `lyrics-sync-editor.js` and the **⏱ Tap-to-Sync (Space)** tab inside `#lyric-paste-modal`, supporting Spacebar line stamping, undo, per-line `-0.1s` / `+0.1s` nudges, progressive `🎯` re-anchoring, UTF-8 preservation, and saving clean sibling `.lrc` files.
  - Extended `python_ml/transcribe_quest.py` with `--lyrics-file`, `--lyrics-lang` (`auto`, `en`, `ja`, `es`, `fr`, `ko`, `de`), and `_align_known_lyrics_to_vocals()` via optional `stable-ts` (`python_ml/requirements-pro.txt`) with automatic CUDA → CPU fallback.
- **High-Quality Vocal Separation: Mel-Band RoFormer & Pre-CREPE De-Reverb (`#176`):**
  - Added selectable **Vocal Separation** (`Standard Demucs 6-Stem` vs `High Quality Mel-Band RoFormer + Lead/Backing`) and **De-Reverb before Vocal Pitch Tracking** controls in `#quest-board-modal`, backed by `try_separate_vocals_roformer()` (conservative segment sizing + CPU/Demucs fallback) and `try_dereverb_vocals_for_pitch()` (`UVR-DeEcho-DeReverb.pth` on a temporary copy).
- **Automatic Loudness Normalization (`-14 LUFS`) (`#177`):**
  - Added `loudness-normalizer.js` (`clampLoudnessGainDb`, `computeLoudnessGainDb`, `applyLoudnessGainToVolume` with `-1.0 dBTP` ceiling and strict `0` mute invariant), FFmpeg EBU R128 `loudnorm` pass-1 measurement in `python_ml/transcribe_quest.py`, per-song `loudnessGainDb` persistence in `song-bundle.js`, and **Auto-Normalize Loudness (-14 LUFS)** toggle in **⚙ Audio & Keys** (`save-backup.js` parity included).
- **Tests:** Added `tests/pipeline-pro.test.js` (3 Node unit tests) and `pipelineProControlsAndTapSync` Electron DOM check in `tests/regression.test.js`.

### Fixed
- **v1.13.0 Peer Review & QA Audit Hardening (`#194`):** Cleared `tapSyncClockTimer` on all modal close paths (`closeLyricPasteModal()`), reset `#lyric-paste-modal` to the Paste tab on open, refreshed `backingAudioEl.volume` and `applyCurrentStemMixToAudioElements()` after `currentSong` assignment so initial song loads apply `loudnessGainDb`, and prevented RoFormer from overwriting Demucs 6-stem `other.wav`.

---

## [1.12.0] - 2026-11-26

### Added
- **Community `.txt` Syllable-Timed Vocal Chart Importer (`#172`):**
  - Added `txt-vocal-chart.js` supporting `#TITLE`, `#ARTIST`, `#BPM` (including comma decimals), `#GAP`, `#MP3`/`#AUDIO`, `#RELATIVE`, `#ENCODING` (UTF-8 + Windows-1252 fallback), `P1`/`P2` duet voice separation, and `:`, `*`, `F`, `G`, `-`, `E` note/phrase tokens.
  - Integrated `.txt` vocal chart loading, sibling audio pairing, Grimoire `Imports/` scanning, **✨ Radiant / 🎤 Rap / 👥 Duet** Spellbook badges, and auto-switch to Karaoke Mode.
- **Karaoke Radiant Bonus Notes, Spoken/Rap Freestyle Bars & Per-Line Rating Pops (`#173`):**
  - Extended `spell-singing.js` with `2x` score & Vocal XP for Radiant (`*` / `G`) notes, pitch-free microphone RMS voice-activity scoring + striped amber/violet bars for Spoken/Rap (`F` / `G`) phrases, and duration-weighted Per-Line Rating Pops (`Cool!`, `Great!`, `Awesome!`, `Perfect!`) with phrase bonus XP.
- **Real-Time Karaoke Key / Pitch Shifting (`#174`):**
  - Added `karaoke-pitch-shift.js` (`±6` semitones) and **♭ - / + ♯** Key Shift stepper in `#spell-singing-stage`, shifting melodic stems & backing audio (bypassing `drums` stem) alongside vocal pitch highway targets and octave-agnostic scorer targets, persisted per song in `song-bundle.js`.
- **Tests:** Added `tests/karaoke-stage-ecosystem.test.js` (4 Node unit tests) and `karaokeStageEcosystemWorks` Electron DOM integration check in `tests/regression.test.js`.

### Fixed
- **v1.12.0 Peer Review & QA Audit Hardening (`#192`):** Guarded `scanWatchedDirectories()` against non-chart `.txt` files, aligned `.txt` Grimoire entry fields (`id`, `spellLevel`, `xpMultiplier`, `totalNotes`, `isFavorite`), added `rawBuffer` + transport enablement in `loadTxtVocalChartFromBuffer()`, tracked per-voice `relativeOffsets` for interleaved `P1`/`P2` `#RELATIVE:YES` charts, ensured `applyKaraokeKeyShiftToAudioElements()` runs on single-track `backingAudioEl` view switches, prevented `MediaElementAudioSourceNode` collisions with `midSideVocalProcessor`, and loaded `karaokeKeyShiftSemitones` in `parseMidiBuffer()`.

---

## [1.11.0] - 2026-11-26

### Added
- **Web MIDI Output Pass-Through to Hardware Digital Piano (`#180`):**
  - Added `midi-output.js` (`enumerateMidiOutputs`, `createMidiOutputController`, `shouldMuteLocalPianoSynth`) and **MIDI Output**, **Out Channel**, **Mute Local Piano Synth**, and **🔇 Panic** (`CC 123`) controls in **⚙ Audio & Keys**.
  - Routes auto-played RH/LH accompaniment, Grimoire 30s MIDI previews, Arcane Drills demos, and on-screen Mouse/QWERTY notes to connected hardware digital pianos without echoing physical MIDI input (`source !== 'midi'`).
  - Flushes `All Notes Off` (`CC 123`), `All Sound Off` (`CC 120`), and `Sustain Off` (`CC 64`) on pause, scrub, section jump, rehearsal loop wraparound, song switch, `blur`, `beforeunload`, and port changes.
- **Arcane Drills: Interactive Scales, Chords & Progression Warmup Dojo (`#178`):**
  - Added `arcane-drills.js` and `modules/arcane-drills-ui.js` supporting all 12 keys, 7 scales/modes, 5 chord inversion drills, 3 progressions (`ii–V–I`, `I–V–vi–IV`, `I–IV–V–I`), and `RH` / `LH` / `Both` hand modes.
  - Added the non-blocking `#arcane-drills-overlay` stage HUD, live 61-key canvas target/context/wrong-key highlights in `modules/highway-renderer.js`, **Play Demo** audition, Circle of Fifths **Next Key** progression, Warmup XP (`25–60 XP`), and `drillsCompleted` Practice Streak tracking.
  - Added `tests/midi-output.test.js`, `tests/arcane-drills.test.js`, Electron DOM checks in `tests/regression.test.js`, and registered all 4 new `localStorage` keys in `save-backup.js`.

### Fixed
- **v1.11.0 Peer Review & QA Audit Hardening (`#190`):** Tracked and cleared `onPreviewMidiNote` timers on preview stop, guarded `handleSustainPedal(isDown, source)` against physical MIDI CC 64 echo loops, flushed `All Notes Off` on timeline section jumps and rehearsal loop wraparounds, persisted `practiceDays` & streak achievements on drill completion, and guarded `Escape` in `arcaneDrillsUI` with `!isAnyModalOpen()`.

---

## [1.10.0] - 2026-11-26

### Added
- **1-Click Bard Save Backup (`#185`):**
  - Added `save-backup.js` + native Electron Save/Open dialog IPC handlers in `main.js` bundling all 4 JSON save files (`bard_profile.json`, `song_stats.json`, `grimoire_library.json`, `grimoire_bundles.json`) and all 17 `localStorage` keys into a single schema-versioned `.json` archive.
  - Added **💾 Export Save** / **📂 Import Save** in `#settings-popover`, the `#import-save-confirm-modal` summary preview, automatic `save_backups/pre-import-*` safety backups, and `tests/save-backup.test.js` (2 Node unit tests + DOM checks).
- **Modularized `renderer.js` (`#184`):**
  - Extracted ~3,050 lines out of `renderer.js` (16,671 → 13,620 lines) into 4 cohesive domain modules: `modules/spellbook-ui.js`, `modules/highway-renderer.js`, `modules/performance-modal.js`, and `modules/audio-engine.js`, keeping all top-level bindings and `npm test` 100% green at every step.

### Fixed
- **v1.10.0 Peer Review & QA Audit Hardening (`#188`):** Exported missing `startAudioAudition` and `runAutoAlignFirstOnset` from `modules/audio-engine.js`, fixed stale `stageViewMode` capture in `modules/performance-modal.js`, added `grimoire_bundles.json` to `.gitignore`, removed dead `deps` getters/setters in `renderer.js`, validated string values in `localStorage` restore, and pruned `save_backups/pre-import-*` beyond 10 backups.

---

## [1.9.0] - 2026-11-26

### Added
- **Rhythm & Sight-Reading Polish (`#179`, `#181`, `#182`, `#183`):**
  - Added `highway-practice-tools.js` with pure helpers for resolution-normalized Highway Scroll Speed (`0.5x–2.5x`, persisted in `localStorage`), falling note labels (`Note Names` / `Scale Degrees 1–7` / `Off`), `CC 64` Sustain Pedal span extraction, timing-error classification/histogram buckets, metronome beat scheduling, and timeline section/measure marker extraction.
  - Added the left-edge **Sustain Pedal (`CC 64`)** hold ribbon + live pedal indicator on the Spell Highway (`#179`), the live `#hud-hit-error-pill` (`Early ← | → Late`) + post-song `#modal-timing-scatter-canvas` histogram (`#181`), the `#highway-scroll-speed-slider` (`0.5x–2.5x`) (`#182`), and toggleable **Count-In (1 Bar)** + **Metronome Click** (`Tone.MembraneSynth`) + clickable `#timeline-section-markers` (`#183`).
  - Added `tests/highway-practice-tools.test.js` (5 Node unit tests) and 4 new headless Electron DOM assertions in `tests/regression.test.js`.

### Fixed
- **v1.9.0 Peer Review & QA Audit Hardening (`#186`):** Fixed double-transposition of `notationScore.primaryKeySpec` in Scale Degrees mode, raised `.timeline-section-markers` `z-index` to `4` (and guarded disabled slider state) so section ticks receive mouse clicks cleanly, reset `#strike-status-text` when Count-In crosses `t = 0`, refreshed `#hud-hit-error-pill` on `setStageViewMode` and `accompanimentSelect` changes, and raised the Count-In duration cap to `8.0s` for slow tempos.

---

## [1.8.0] - 2026-11-26

### Added
- **Tavern Crowd Fail State: Crowd Warning, 10-Hit Recovery & Boo-Off (`#164`):**
  - Extended `tavern-setlists.js` with tier-scaled miss-streak thresholds (**15** misses Cantrip–2nd, **10** misses 3rd–5th, **7** misses 6th–9th), 10-hit consecutive recovery, and boo-off state transitions (`getCrowdWarningThreshold`, `createCrowdFailState`, `isCrowdFailStateActive`, `advanceCrowdFailOnHit`, `advanceCrowdFailOnMiss`).
  - Added the live `#crowd-warning-banner` (`⚠️ Crowd Restless! Win them back (X/10)`) with recovery progress bar, pulsing `.crowd-warning` mood pill, **🍅 Booed Off Stage!** modal (`#boo-off-modal`) preserving earned XP without counting the song as completed, and **On Crowd Boo-Off** (`End Song (Default)` / `Continue Playing`) setting in `#settings-popover`.
  - Exempted Wait Mode, Karaoke, Tutorial, Listen-Only, and Rehearsal Loop; added `tests/crowd-fail-state.test.js` (3 Node unit tests) and 3 new headless Electron DOM checks in `tests/regression.test.js`.

### Fixed
- **Tavern Crowd Fail State Peer Review & QA Audit Hardening (`#170`):** Gated crowd recovery hits on `rhythmTier !== 'miss' && !group.wrongKeyDuringRoll`, synchronized warning state across Rhythm Mode / Practice Mode / Rehearsal Loop toggles via `syncCrowdFailStateForModeChange()`, forced `startPlayback()` to restart from the beginning after an `End Song` boo-off, added `prefers-reduced-motion` override and `aria-live="polite"`, and added boo-off-aware Setlist messaging.

---

## [1.7.0] - 2026-11-26

### Added
- **Grimoire Hall of Legends — Personal Records Board (`#162`):**
  - Added `hall-of-legends.js` with qualifying full-difficulty piano run validation (`≥80%` note coverage, excludes Karaoke, Wait Mode, slow tempo, hand isolation, loops, Encore Drill, and listen-only), anti-farm personal record evaluation (baseline sets record with 0 bonus, ties pay 0, strictly beating a prior non-zero record pays `+50 XP` per record), and Top-10 ranking.
  - Added the 11th Grimoire spread (`🏆` bookmark tab after 9th-Level) showing **Best Accuracy** (left page) and **Biggest Single-Run XP** (right page) side by side with tap-to-load support and a **New Personal Record!** celebration banner in the Performance Check modal.
- **Grimoire 30-Second Audio Preview (`#163`):**
  - Added `grimoire-preview.js` providing an isolated 30-second preview controller supporting both **`🎙 Recording`** (backing audio, hidden when unavailable on disk) and **`🎹 Piano MIDI`** (50 ms lookahead synth playback without touching highway state or XP).
  - Added `▶` / `■` preview buttons with 30-second progress rings on every Grimoire song row, a `🎧 Preview` button in the Spell Details bar, a floating source-picker menu, and stop hooks on Stop, Load, Close, Page Flip, Attuned Filter Toggle, Spell Delete, Playback Start, and `beforeunload`.
  - Added `tests/legends-and-preview.test.js` (6 Node unit tests) and 6 new headless Electron DOM checks in `tests/regression.test.js`.

### Fixed
- **Song-Stats Startup Migration Field Loss (`#167`):** Preserved extended per-song fields (`weakBarHistory`, `preferredTempo`, `bestAccuracySetAt`, `bestRunXp`, `bestRunXpSetAt`) across startup migration in `renderer.js`, added `song_stats.json` to `.gitignore`, and backed up/restored `song_stats.json` and `bard_profile.json` during `npm test`.
- **Hall of Legends & Audio Preview Peer Review & QA Audit Hardening (`#168`):** Restored `#spellbook-song-list` visibility when leaving Hall of Legends, guarded `bestAccuracy` record updates behind `qualified`, emitted stopped state on failed preview switch, honored `0` muted backing volume, stopped preview on Attuned toggle / spell delete, prioritized `Escape` to close `#spellbook-preview-menu` before closing the Grimoire modal, normalized `pathToFileURL().href`, and hardened migration date comparisons.

---

## [1.6.0] - 2026-11-26

### Added
- **Karaoke Synced Lyrics Pipeline & Apple Music Word Sweep (`#159`):**
  - Added `lyrics-fetcher.js` with noisy YouTube title cleaning (`cleanSongQueryFromTitle`), LRCLIB `/api/get` & `/api/search` word-level YAML `lyricsfile` (`hasWordSync`) and line-level `syncedLyrics` fetching (`±5s` duration matching), enhanced `<mm:ss.xx>` word-tag LRC parsing (`parseEnhancedLrcText`), and sibling `.lrc` persistence.
  - Added a 3-tier automatic synced lyrics cascade in `python_ml/transcribe_quest.py` (**Tier 1**: LRCLIB word/line sync; **Tier 2**: `yt-dlp` `.json3` word-timed and `.vtt` WebVTT captions; **Tier 3**: optional local `faster-whisper` word-timestamped ASR on isolated `vocals.wav`).
  - Added in-app 1-click **`🔍 Fetch Lyrics`** (`#btn-karaoke-fetch-lyrics`), **Lyric Timing Sync** popover (`#karaoke-lyrics-sync-popover` with `-0.5s`/`-0.1s`/`+0.1s`/`+0.5s`, `⚡ Align to First Vocal` via `computeAutoAlignLyricsOffset()`, and `↺ Reset`), intra-word Radiant Gold fill sweep (`--word-fill-pct`), screen-reader-safe per-phrase `#karaoke-sr-announcer`, and zero Solfège clutter on melisma notes when real lyrics exist.
- **Let's Sing / Lips Simplified & Sliding Vocal Pitch Highway (`#160`):**
  - Upgraded `Stem: Vocals` extraction in `python_ml/transcribe_quest.py` (`transcribe_separated_stems_for_highways()` → `extract_vocal_melody_crepe(..., fold_to_rh_piano=False, median_smooth_ms=170)`) with 170 ms sliding median vibrato smoothing in true vocal register (`E2`–`C6`), legato micro-gap merging, and a smoothed monophonic DSP fallback.
  - Added client-side `simplifyVocalNotesForSinging()` in `spell-singing.js` (harmonic octave spike clamping, `<140ms` `±1`-semitone vibrato absorption, `<95ms` breath-gap merging, and `slideToNext` detection), cubic Bezier S-curve portamento glide ribbons (`ctx.bezierCurveTo`), interpolated glide pitch scoring (`isGlideBridge`) that preserves combo, non-overlapping lyric labels, and Warm Tavern Obsidian / Eldritch Blue / Radiant Gold stage styling.
- **Apple Music Sing-Style Vocal & Harmony Control (`#161`):**
  - Added `vocal-harmony-dsp.js` providing per-song `vocalMix` (`leadVolume` defaulting to `25% Guide Vocal`, `harmoniesEnabled: true`), `computeVocalMixMatrixGains()`, and a real-time Web Audio **Stereo Mid/Side Matrix** (`createMidSideVocalProcessor()` with explicit 2-channel speakers upmix and suspended `AudioContext` resume guard).
  - Updated `python_ml/transcribe_quest.py` to feed 44.1 kHz **stereo** WAV into `separate_audio_into_6_stems()` across both full transcription and `--audio-only --split-stems` paths, plus optional `audio-separator` (`UVR-MDX-NET-Karaoke_2.onnx`) Lead/Backing vocal splitting (`vocals_lead.wav` + `vocals_backing.wav`) persisted via `song-bundle.js`.
  - Added synchronized Lead Vocal fader + `✨ Harm` controls in `#spell-singing-stage`, Bar 2's contextual `#btn-vocal-mix-bar` on the `🎤 Vocals` Highway, and `#audio-sync-popover` (`0% Mute` / `25% Guide` / `100% Full`), plus `tests/karaoke-and-lyrics.test.js` and new Electron DOM assertions in `tests/regression.test.js`.

### Fixed
- **Top-Bar Sync Pill & Settings Text Pill `.btn-icon` Overflow (`#158`):**
  - Overrode `.btn-icon`'s fixed `20×20px` box on `.btn-audio-sync`, `.capo-step-btn`, and `#qwerty-pill .btn-icon` in `styles.css` (`width: auto; white-space: nowrap; flex-shrink: 0`) so `🎧 Sync 6-Stem • +0.00s` never spills onto neighboring controls across `1024px`–`1920px+`.
- **Karaoke Suite Peer Review & QA Audit Hardening (`#166`):**
  - Fixed `ReferenceError: shouldPlay is not defined` in `syncBackingAudioElement()` on multi-stem songs, disconnected `midSideVocalProcessor` on song switch in `parseMidiBuffer()`, guarded stale-song `.lrc` overwrites & `bardProfile` sync in 1-click Fetch Lyrics, disabled `#btn-vocal-mix-bar` on MIDI-only songs, handled discrete `vocals_lead`/`vocals_backing` without `vocals.wav`, preserved leading text before `<mm:ss.xx>` tags and arbitrary YAML key order in `lyrics-fetcher.js` / `transcribe_quest.py`, fixed UVR `backing` filename priority and CREPE double median smoothing, cached teleprompter DOM refs with dirty-checked `--word-fill-pct`, and restored `grimoire_bundles.json` after `npm test`.

---

## [1.5.2] - 2026-11-23

### Fixed
- **Top-Bar Cramping, Overlap & Right-Edge Clipping (`index.html`, `styles.css`):**
  - Wrapped `#spell-name-display` and `#spell-difficulty-badge` inside `.spell-meta-main` (`min-width: 0; overflow: hidden`) so long song titles and difficulty pills truncate cleanly inside their own flex box instead of spilling over `#btn-play-pause` (`Cast Spell`), while keeping `ⓘ Details` and `🎧 Sync` outside so popovers never clip.
  - Added a responsive 2-row wrap on `#spell-scroll-bar` below `1820px` (Row 2a: Spell Metadata, Transport, View Switch; Row 2b: `Wait`, `Rhythm`, `Highway`, `Practice`, `Band`, `Tempo`) so `#tempo-control-group` and right-side controls never clip off-screen at `1024px`–`1600px`.
  - Protected Bar 1 (`#tavern-header`) at `<= 1120px` by hiding `.app-title` and `.arcane-crest` and allowing `#hud-bard-title` to truncate cleanly so `⚙ Audio & Keys` stays visible down to `1024px`.

---

## [1.5.1] - 2026-11-21

### Changed & Fixed
- **Main-Thread I/O, Idle Canvas & DOM Dirty Checks (`#150`, PR `#157`):**
  - Added debounced `scheduleSaveBardProfile()` / `flushSaveBardProfile()` in `renderer.js` so note/chord completions no longer execute synchronous `fs.writeFileSync` + double `JSON.stringify` on every hit (flushed on pause, song end, and `beforeunload`).
  - Short-circuited 60 FPS `renderCanvas()` while `isTavernMenuVisible && !playbackState.isPlaying`.
  - Cached transposed chord markers on `currentSong` and added dirty checks to `updateTimelineUI()`, `updateChordBannerHUD()`, and `setStrikeStatusBadge()`.
- **Highway Complexity & Canvas 2D State Churn (`#151`, PR `#157`):**
  - Added early `break` to Arcade note expiration loops, `findFirstNoteIndexAtOrAfter()` binary-search cursors in `processSongAudioTriggers()` and `drawFallingSpellHighway()`, and sliding-window pointers in `computeMidiChordMarkers()`, `midi-hygiene.js`, and `python_ml/transcribe_quest.py`.
  - Reused `reusableStrikeLineGuides` `Map`, hoisted uniform key fonts outside the 61-key loops, capped per-particle `shadowBlur`, and bounded `timingErrorsMs` to 2,000 samples.
- **Vocal Pitch DSP & Karaoke Mode (`#152`, PR `#157`):**
  - Removed unused `diff` allocation, reused `scratchYinCmnd`, and accepted `precomputedRms` in `instrument-input.js` (`detectPitchFromFloat32Buffer`), while throttling live audio pitch polling to ~55 Hz.
  - Cached Karaoke stage dimensions on resize instead of calling `getBoundingClientRect()` every frame, dirty-checked `updateKaraokeHudStats()`, batched contiguous pitch-trail `ctx.stroke()` paths and replaced `shadowBlur` in `spell-singing.js`, tracked per-lane `audio-drums` release timers, and added 0-XP Karaoke completion feedback.
- **Audio Engine, 6-Stem Sync & WebMIDI (`#153`, PR `#157`):**
  - Removed duplicate per-frame `syncBackingAudioElement()`, guarded `HTMLAudioElement` property mutations (`muted`, `preservesPitch`, `playbackRate`), switched Salamander piano sample loading to async `pathToFileURL`, fixed the Beat-1 audition button race condition, and cached `midiAccessInstance` on rescan.
- **Notation Engine & OMR Confidence (`#154`, PR `#157`):**
  - Fixed `invalidateMeasure()` tile lookup, reduced `collectBarSegments()` to `O(M + N)`, memoized `midiToVexKey()`, reused `nowMs` in the overlay loop in `notation-engine.js`, and fixed `analyzeOmrConfidence()` in `omr-confidence.js` displaying `Key signature shift (?)` and duplicate meter/key warnings.
- **Song Bundles, MusicXML & Python ML (`#155`, PR `#157`):**
  - Replaced 70+ per-song `fs.existsSync`/`statSync` calls with single-pass `fs.readdirSync` in `song-bundle.js`, added `O(log T)` binary-search `ticksToSeconds()` in `musicxml-converter.js`, vectorized `_write_mono_float_wav()` in `python_ml/transcribe_quest.py`, and added subprocess timeouts in `python_ml/omr_import.py` and `transcribe_quest.py`.
- **CSS/GPU Compositor, 3D D20 Disposal & Revelry Peak Mood (`#156`, PR `#157`):**
  - Halted offscreen CSS animations inside `.tavern-title-splash.dismissed *` and `.tavern-scene-overlay.hidden *`, removed 3x `backdrop-filter: blur()` over the 60 FPS `#spell-canvas` in `styles.css`, freed the 2D atlas `<canvas>` and Cannon listener on 3D D20 `dispose()` in `d20-roller.js`, added `decoding="async"` / `loading="lazy"` in `index.html`, and tracked `peakCrowdMoodId` for College of Revelry in `bard-colleges.js` and `renderer.js`.

---

## [1.5.0] - 2026-11-20

### Added
- **Optional Transkun V2 High-Accuracy Solo Piano Engine (`#144`, `#145`, PR `#147`):**
  - Added `--engine basic-pitch|transkun|auto` to `python_ml/transcribe_quest.py` (default `basic-pitch`), preserving 44.1 kHz audio input, applying CC 64 sustain-pedal extension (`parseEventAll(..., extendSustainPedal=True)`) before `< 95 ms` hygiene filtering, estimating BPM via `pretty_midi`, and falling back automatically to `basic-pitch` → DSP when PyTorch/Transkun is not installed.
  - Added optional `python_ml/requirements-transkun.txt` and Quest Board **Piano Engine** selector (`Fast — Spotify basic-pitch` vs `High-Accuracy Piano — Transkun V2`) in `index.html`, `styles.css`, and `renderer.js`.
  - Added `docs/transkun-spike-findings.md` documenting the 5-song head-to-head benchmark (`basic-pitch` vs Transkun V2 vs ByteDance), spArtitI claim verification, and architectural decision record.
- **Demucs 4-Stem + CREPE Vocal Melody & Harmony Full-Song Pipeline (`#146`, PR `#148`):**
  - Added `--full-song-pipeline auto|demucs-crepe|basic-pitch` in `python_ml/transcribe_quest.py` for `#123` Full-Song Arrangement mode.
  - Added `separate_audio_into_4_stems_demucs()` (`htdemucs` 4-stem, or reusing already-separated `vocals`/`other`/`bass` stems), `extract_vocal_melody_crepe()` (`torchcrepe` Viterbi + periodicity/RMS gating + 40 ms hysteresis note segmentation with `librosa.pyin` fallback), and `extract_harmony_chords_from_stems()` (CQT chroma 2-beat Left-Hand root + fifth/third chord extraction).
  - Added optional `python_ml/requirements-full-song.txt` and Quest Board **Full-Song Pipeline** selector under Full-Song Arrangement mode.

### Fixed
- **Demucs 6-Stem Piano Routing (`#144`, `#145`, PR `#147`):** Stopped routing `piano-cover` + `--split-stems` transcription through the weak `htdemucs_6s` `piano.wav` stem; 6-stem separation now powers the play-along mixer and Multi-Instrument Highways while piano-cover transcription uses clean audio.

---

## [1.4.0] - 2026-11-18

### Added
- **Spell-Singing — Standalone Karaoke / Let's Sing Mode (`#43`, `#124`–`#127`):**
  - Added `spell-singing.js` with MusicXML `<lyric>` extraction, `.lrc` sidecar parsing, Paste Lyrics modal (persisted per song), and Solfège (`Do Re Mi`) fallback.
  - Added standalone Karaoke Stage (`#karaoke-stage`) with horizontal Vocal Pitch Highway, dynamic phrase auto-zoom, live cents ribbon, 2-line teleprompter, octave-agnostic (`mod 12`) scoring, 100ms singing-break forgiveness, and a dedicated Vocal XP / Vocal Level pool (Level 40 Piano title renamed to *Grand Skald*).
  - Added Plug-In Instrument Auto-Routing & Mic/Headphone Bleed Guard with live `devicechange` hot-plug detection (`#124`, `#131`).
- **Multi-Instrument Highways & Plug-In External Instrument Rig (`#42`):**
  - Added `instrument-input.js` supporting external MIDI keyboards/channels, GM E-Drums, Line-In/Mic pitch & acoustic drum onset detection, and USB/Bluetooth gamepads.
  - Added `HIGHWAY_INSTRUMENTS`, `detectAvailableInstrumentHighways()`, and `mapInstrumentHighwayNotes()` in `midi-hygiene.js` to chart Piano, Bass, Drums, Guitar, Vocals, or Synth/Other onto the highway.
- **6-Stem AI Separation & Play-Along Mixer (`#41`):**
  - Added `--split-stems` (`htdemucs_6s` + spectral/transient fallback) in `python_ml/transcribe_quest.py`, `<Base>.bundle.json` stem sidecars, and an in-app 6-Stem Mixer with per-stem Mute/Solo and volume controls.
- **Quest Board Full-Song Piano Arrangement (`#123`):**
  - Added `--mode piano-cover|full-song` in `python_ml/transcribe_quest.py` and `buildFullSongArrangement()` in `midi-hygiene.js` for playable RH melody + LH chords from full-band tracks.
- **Automated Regression Suite (`#133`):**
  - Added `npm test` (`tests/run-tests.js`, `tests/regression.test.js`) covering 18 unit suites and 17 headless Electron DOM checks.

### Changed
- **Electron Runtime Upgrade (`#121`):** Upgraded Electron to `v45.3.4` and updated deprecated APIs.

### Fixed
- **Full-Codebase Audit & Stability Hardening (`#128`–`#143`):**
  - **Live Gameplay, Karaoke, Input & UI (`#128`–`#132`, `#135`–`#137`, `#142`, `#143`):** Fixed paused-mic vocal scoring, backward-scrub pitch trail pruning, `beforeunload` mic/OMR/child cleanup, modal keyboard & Escape guards, GM Tom `48`/`50` drum lane mapping, 6-stem mixer sync, Revelry `rowdy` crowd mood, and Vocal stats in Bardic Annals.
  - **Sheet Music, Notation, MusicXML & Song Data (`#134`, `#140`, `#141`):** Fixed VexFlow 5 dotted-rest tokens, transposed MusicXML per-measure key specs, `scoreId` transpose key, `invalidateMeasure` cache eviction, lookahead alpha caching, volta pass reset, multi-`direction-type` metronome parsing, durationless whole-measure rests & multi-part sync, first-part concert key preservation, staff `>= 3` preservation, leading-`..` portable paths, cleared bundle field preservation, case-insensitive/songId key migration, finite pitch folding, loop-based `minT`/`maxT`, and `chosenPlayableIndices`.
  - **Python ML Transcription & OMR (`#138`, `#139`):** Hardened Demucs `Popen` UTF-8 decoding & `finally` cleanup, removed 180s/240s audio truncation caps, added full-mix fallback for silent piano stems, enforced `--no-backing`, hardened OMR top-level error reporting, multi-page `ET.parse` stitching, `pypdfium2` handle closing, `$1`/`$&`-safe XML title overrides, and renderer OMR error/stale-close/beforeunload lifecycle guards.

---

## [1.2.0] - 2026-11-13

### Fixed
- **Issue #96: Split View & Score View 60 FPS Performance Optimization (`notation-engine.js`):**
  - Pre-baked the Warm Grimoire Parchment + ruler strip into an offscreen background buffer (`getOrBakeBackground()`) blitted once per frame instead of re-compositing a full-viewport `CanvasPattern` at 60 FPS.
  - Expanded the LRU measure tile cache from `30` to `120` tiles, added idle lookahead pre-warming (`scheduleLookaheadPrewarm()`) with `activeScoreId` cancellation, replaced per-frame `ctx.shadowBlur` on the Crimson playhead with a two-pass halo stroke, and switched measure/tick lookups to binary search.
- **Issue #97: Smooth Notation Camera & Notehead-Tracking Playhead (`notation-engine.js`):**
  - Replaced rigid per-notehead camera locking with a frame-rate-independent damped camera (`cameraScoreX`) and a notehead-tracking Crimson playhead (`drawNeedleX`) clamped inside a safe corridor (`[gutterRight + 24px, 55% width]`), eliminating sudden scroll-speed surges between sparse and dense bars while keeping instant snapping on seeks and Rehearsal Loop wraparounds.
- **CommonJS Compatibility:** Pinned `three` to `0.170.0` in `package.json` for Electron 33 CommonJS `require('three')` compatibility in `d20-roller.js`.

### Added
- **Issue #39: Epic C — Scrolling Grand-Staff Sheet Music Split View:**
  - Added `notation-engine.js` powered by `vexflow` (`^5.0.0`) and `@vexflow-fonts/bravura` (`^1.0.2`, bundled locally via `@font-face` in `styles.css`): renders Warm Grimoire Parchment (`#f4ebd9` + `./assets/images/notation/parchment-scroll-tile.png`), sticky left clef/key signature gutter (`getOrRenderStickyGutter()`), 30-tile LRU offscreen canvas cache, monotonic `tickToScoreX()` playhead tracking, Wax-Seal Crimson `#9f1239` playhead, multi-tempo/time-signature maps, key-signature normalization (`fromMidiMeta` minor key fix + Krumhansl fallback) with courtesy cancellation naturals on modulation, binary (16th) + triplet (8th tuplet) beat solving, cross-bar `StaveTie` arcs, `8↑`/`8↓` octave-fold tags, Rehearsal Loop `A–B` ribbon, and RH/LH/Wait-locked (`#065f46`)/overdue (`>2.0s` `#b91c1c` pulsing ring) highlights.
  - Added Bar 2 `#view-mode-segmented` ARIA `radiogroup` (`Highway | Split | Score`) with `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` navigation, unmodified `1`/`2`/`3` hotkeys (guarded when modals, text inputs, `<select>`, or the Tavern Menu are open), and strict `'highway'` boot default (`setStageViewMode('highway')`).
  - Integrated Score mode `collectOnly` strike-line key guides in `drawFallingSpellHighway()`, `#notation-wait-pill` overlay (`syncNotationWaitOverlayPill()`), non-blocking `#notation-quality-banner` (`assessNotationQuality()`, suppressed on MusicXML) with 1-click Smart MIDI Hygiene cleanup or Highway switch, and single-row Bar 2 responsive breakpoints down to `1024px`.

- **Issue #76: Grimoire Song Bundle (Sheet Music + MIDI + Backing Audio Sync) & Smart MIDI Hygiene:**
  - Added `midi-hygiene.js` (`isUtilityTrack()`, `isLeadMelodyTrack()`, `isPianoCandidateTrackSmart()`, `selectAutoPianoTracks()`, `cleanPlayableHandNotes()`): excludes DAW utility/SFX tracks (`Chords`, `Markers`, `Click`), elevates Lead Melody + warm accompaniment over sparse late-song piano fills in GM band MIDIs, safely skips empty/percussion fallback tracks, and non-destructively snaps micro-jittered chord onsets (`<= 26ms`), strips transient ghost glitches (`< 80ms`, `velocity < 48`), caps `> 4`-note GM octave slabs (preserving top melody on RH, root bass on LH, and unique pitch classes), and trims runaway pedal sustains (`> 6.0s`).
  - Added global and per-song Smart MIDI Hygiene toggling via `#toggle-midi-cleanup` and `#stat-cleaned-chip` without writing extraneous sidecars when unbundled songs follow the global preference.
  - Added `song-bundle.js` and dual persistence (`grimoire_bundles.json` + portable `<Base>.bundle.json` sidecars) linking Playable Notes (`.mid`/`.musicxml`/`.mxl`), Sheet Music Reference (`.musicxml`/`.pdf` in `./Imports/Sheets`), Backing Audio (`.wav`/`.mp3`/`.m4a`/`.ogg`/`.flac`), YouTube/Spotify bookmark URLs, explicit `audioUnlinked`/`sheetUnlinked` suppression flags, and per-song sync/hygiene calibration with strict path-first & `BUILTIN_DEMO` isolation.
  - Extended `python_ml/transcribe_quest.py` with `--audio-only` (`yt-dlp` clean stereo backing audio extraction without Basic Pitch ML synthesis), virtualenv-aware `resolvePythonExecutable()`, and Windows `taskkill /t /f` child-tree termination on unload.
  - Added 2-tab **The Quest Board** (`#btn-quest-tab-bundle` / `#btn-quest-tab-transcribe`) with collapsible Today's Tavern Bounties (`#btn-toggle-quest-bounties`), a Clean Song Bundle Builder (pre-validating notes files prior to YouTube downloads, preventing cross-song asset collisions, and supporting direct Spellbook edit prefill via `#btn-spellbook-bundle`), and WAI-ARIA `ArrowLeft`/`ArrowRight`/`Home`/`End` tab navigation.
  - Added contextual **Backing Audio Sync Calibrator** (`#btn-audio-sync`, `#audio-sync-popover`, `#btn-settings-open-sync`) in Bar 2 with Start Offset steppers (`-50ms`/`-10ms`/`+10ms`/`+50ms`), 1-tap **Audition 0:00** & **Mark Beat 1**, Web Audio RMS **Auto-Align** onset detection, and **Audio Drift Match** (`95.0%`–`105.0%`) synced cleanly in `animationLoop()`.

### Changed
- **Issue #76: Bar 2 Responsiveness, Quest Board 2-Tab Layout & Accessibility Polish:**
  - Refined `#spell-scroll-bar` responsive breakpoints (`@media (max-width: 1460px)` and `1120px` in `styles.css`) so `#audio-sync-anchor` and `.spell-title-group` remain readable alongside transport and Rehearsal Loop controls.
  - Updated `#grimoire-spellbook-modal` details panel with bundle indicators, Sheet Reference quick-open (`#btn-spellbook-open-sheet`), YouTube/Spotify external reference links, and 1-click `#btn-spellbook-bundle` editing.
  - Added missing `aria-label` attributes to icon close/clear buttons, `returnFocus` restoration on Conservatory popover dismissal, `closeStreakPopover()` coordination across modals, and visible-only `Tab` focus trapping.

### Added
- **Issue #40: MusicXML Import to MIDI (`.musicxml`, `.xml`, `.mxl`):**
  - Added pure-JS `musicxml-converter.js` (0 external runtime deps, using `@tonejs/midi` + Node `zlib.inflateRawSync` for compressed `.mxl` ZIP archives via `META-INF/container.xml`).
  - Supports `<score-partwise>` and `<score-timewise>`, Grand Staff `<staff>1` (Right Hand Gold) & `<staff>2` (Left Hand Blue) mapping, extra pitched parts routed to Backing Band (`#playable-track-select`), score-synchronized `<repeat>` / 1st-2nd `<ending>` unrolling, `<tie>`/`<tied>` merging, `<chord/>`, `<backup>`/`<forward>`, `<sound tempo>`/`<metronome>` tempo changes, and `<key>`/`<time>` signatures.
  - Captures `<harmony>` chord symbols and `<lyric>` counts on `currentSong` metadata for future `#39`/`#43`, and surfaces non-blocking amber warning / crimson error toasts (`#grimoire-toast`) for skipped `<grace/>` notes, simplified `<ornaments>`, or malformed files.
  - Integrated `.musicxml`, `.xml`, and `.mxl` into `#midi-file-input` (`📜 Import Spell`), Spellbook `📜 Import File`, full-window drag-and-drop (`#global-drop-overlay`), `./Imports` & `./Midi Test Files` folder watcher (`fs.watch` + polling), Key Signature badges (`#stat-key-sig-chip`, `#spellbook-detail-keysig`), and paired backing audio lookup.

- **Issue #24: Bardic Inspiration Meter (Star Power & Combo Shield):**
  - Upgraded `#hud-inspiration-banner` into a clickable pill-gauge (`#hud-inspiration-fill`) showing live charge progress (`+4%` per clean note = 25 clean notes for 100%, `+1%` per fumbled note), ready state, and active burst countdown.
  - Added **Manual 2x XP Surge** (`activateBardicInspirationBurst()` via HUD pill click or `Enter` key): spends a 100% charge for a 10-second `2.0x XP` boost with a draining meter, golden strike-line glow, and pulsing golden Star Power canvas border aura.
  - Added **Auto Combo Shield** in `recordSpellChainBreak()`: holding a 100% charge automatically absorbs 1 off-key/missed combo break to save your active Spell Chain (`🛡️ COMBO SAVED!`).

- **Issue #25: d20 Performance Check at Song End (3D Physics Dice Roller):**
  - Added `d20-roller.js` powered by `three` + `cannon-es`: mounts a dark green tavern felt & walnut wood dice tray overlay (`#d20-tray-overlay`) inside `#performance-check-modal`, tosses a numbered gold 20-sided icosahedron (`ConvexPolyhedron`), detects bounce impacts for Tone.js clatter sounds, reads the actual top face (`1..20`) on settle, and disposes cleanly on modal close.
  - Added D&D 5E `d20 + Bardic Accuracy Mod vs Song DC` scoring (`buildD20Outcome`, `computeBardicAccuracyMod`, `getSongPerformanceDC`) with reward XP tiers: Nat 20 (`+150 Bonus XP` + celebratory arpeggio), Critical Success (`+75 XP`), Success (`+35 XP`), Missed DC (`+10 Consolation XP`), and Nat 1 (`+5 Consolation XP` + tomato flavor + sad interval).
  - Enforced one roll per song (`songSessionStats.d20Outcome`), ghosted 0-attempt preview mode, `prefers-reduced-motion` instant physics settle, and click / `Space` / `Enter` fast-settle.

- **Issue #63: Practice Tempo Control (Slow the Song Down):**
  - Expanded `#playback-speed-select` and `REHEARSAL_SPEED_PRESETS` (`#30`) to granular practice steps (`0.5x`, `0.6x`, `0.7x`, `0.75x`, `0.8x`, `0.85x`, `0.9x`, `1.0x`, `1.25x`).
  - Added clickable on-screen **`−`** / **`+`** stepper buttons (`#btn-tempo-down`, `#btn-tempo-up`) flanking `#playback-speed-select` (plus `-` and `=` keyboard shortcuts) with `.tempo-modified` gold highlight when practicing off `1.0x` and responsive shrinking on `1024px–1280px` viewports.
  - Added centralized `setPracticeTempo()` / `stepPracticeTempo()` syncing the Spell Highway, MIDI accompaniment, and `backingAudioEl.playbackRate` with `preservesPitch = true` live mid-playback, and persisted `preferredTempo` per song in `songPlayHistory`.

- **Issue #62: Post-Song Breakdown (What Tripped Me Up):**
  - Added per-measure accuracy tracking (`songSessionStats.measureStats`, `getSongBarDurationSec()`, `getMeasureNumberForTime()`, `recordMeasureOutcome()`) for player-controlled hands across Wait Mode and Arcade Mode.
  - Added `#modal-breakdown-section` inside `#performance-check-modal` showing 4 clickable phrase-section accuracy pills (`Bars X–Y` with color-coded tier bars) and the top 2–3 weakest measures (or a flawless banner when 0 mistakes occurred), hidden on 0-attempt previews.
  - Wired 1-tap **`🔁 Practice This`** buttons (`practiceWeakRegion()`) to pad single short bars to at least `2.0s`, close the modal, arm `rehearsalLoopState` (`#30`), jump to `A - 0.8s` pre-roll, sync backing audio, and pause playback so the player can place their hands on the keys before pressing Space.

- **Issue #30: Loop Practice Mode (Rehearsal):**
  - Added inline Rehearsal Loop controls (`[A]`, `[B]`, `🔁 Loop`, and `▾` options popover) to `#spell-scroll-bar` with keyboard shortcuts (`[` Set A, `]` Set B, `\` Toggle Loop) that never collide with QWERTY piano keys.
  - Added visual A–B loop range fill and bracket markers (`#loop-range-fill`, `#loop-marker-a`, `#loop-marker-b`) on the timeline scrubber, plus golden `LOOP A` / `LOOP B` boundary lines on `#spell-canvas`.
  - Implemented seamless A–B loop wrapping with a `0.8s` pre-roll (`REHEARSAL_PREROLL_SEC`) in both Wait Mode and Arcade Mode, syncing MIDI triggers and `backingAudioEl` without triggering the end-of-song Performance Check modal.
  - Added optional **Auto-Ramp Tempo** inside `#rehearsal-popover` that steps up through `#playback-speed-select` presets (`0.5x → 0.75x → 1.0x → 1.25x`) after each 0-miss clean pass.

- **Issue #79: Grimoire Favorites (Attuned Spells):**
  - Added a clickable Star/Attune button (`.spellbook-card-star-btn`) to every Grimoire song card and a matching Star/Attune button (`#btn-spellbook-favorite-song`) to the Spell Details action bar.
  - Added an **Attuned** filter toggle (`#btn-spellbook-favorites-filter`) with live attuned count badge (`#spellbook-fav-count`) next to the Spellbook search input, showing all starred songs across all difficulty tiers in one view and remembering the filter state across modal opens and restarts.
  - Persisted attuned favorites per song in `localStorage` (`collegeOfKeys_grimoire_favorites_v1` & `collegeOfKeys_grimoire_v1`) and `grimoire_library.json` (`isFavorite`) via `loadGrimoireFavorites()` and `saveGrimoireFavorites()`, surviving restarts and folder rescans without ever deleting unstarred songs.

- **Issue #53: Daily Quest System (Tavern Bounties):**
  - Added 3 rotating daily bounties per local calendar day (`DAILY_BOUNTY_SLOTS`: Song/Mode, Precision/Combo, and Volume/Endurance) persisted in `bardProfile.dailyQuests` with zero UTC drift.
  - Integrated a live Daily Bounty status summary onto the Tavern Notice Board (`#menu-daily-bounty-summary` on `station-quest`) with a custom transparent Wax-Sealed Bounty Scroll icon (`assets/images/icons/bounty-seal-transparent.png`), plus a **Today's Tavern Bounties** section at the top of `#quest-board-modal` with progress bars and 1 free daily reroll (`#btn-reroll-daily-bounty`).
  - Wired `updateDailyQuestsOnSongComplete()` into `recordSongPerformance()` so interactive runs automatically progress bounties, auto-claim bonus Bardic XP (including level-ups), light the Hearthfire Streak via `recordPracticeDayActivity({ type: 'quest', xpEarned })`, and display completed bounties in `#modal-quests-banner` inside the Performance Check modal.

- **Issue #66: Hearthfire Practice Streak Calendar:**
  - Added a compact Hearthfire Streak Pill (`#btn-tavern-streak-pill`) docked inside `#tavern-bard-card` on the Tavern Main Menu, featuring a custom transparent Arcane Hearth Flame icon (`assets/images/icons/streak-flame-transparent.png`), live streak count, and today's hearth status.
  - Added an expandable floating Month Calendar Popover (`#tavern-streak-popover`) with Sunday-start weekdays (`S M T W T F S`), previous/next month navigation (disabling future months), highlighted practiced days, today indicator, best streak readout, and `Escape` / outside-click / close-button dismissal.
  - Added local-timezone-safe calendar keying (`getLocalDateKey`, `addLocalCalendarDays`) and `computePracticeStreak()` with yesterday at-risk grace and longest-streak calculation, persisted in `bardProfile.practiceDays`.
  - Wired `recordPracticeDayActivity({ type: 'song', xpEarned })` into `recordSongPerformance()` so any interactive mode (`totalAttempts > 0`, excluding passive Listen Only previews) lights the hearth for the day, while keeping the helper extensible for future `#53` Daily Quests.

- **Issue #77: Delete / Archive Songs from the Grimoire In-App:**
  - Added a visible delete/archive control (`.spellbook-card-delete-btn`) directly on every file-backed Grimoire song card in the spellbook list alongside the spell details archive button (`#btn-spellbook-delete-song`), while keeping the in-memory Built-In Demo Spell protected.
  - Added an in-app Tavern Dark Mode confirmation dialog (`#delete-spell-confirm-modal`) displaying the song title, an active-highway warning when applicable, and the exact list of files moving to `./Archive` (`Escape`, backdrop click, and stacked `Tab` focus-trap support).
  - Implemented `moveFileToArchive()` in `renderer.js` to move MIDI files, paired backing audio, sibling sheet music, and future `#76` bundle parts directly into a local `./Archive` directory (with automatic timestamped deduplication on collision), so songs are safely preserved locally without entering the OS Recycle Bin or requiring main-process IPC round-trips.
  - Implemented `unloadCurrentSongToEmptyState()` in `renderer.js` to release active backing audio handles, stop playback, reset transport controls/progress/difficulty UI, clear matching `lastSongPath`/`lastSongTitle`, and prevent stuck highway states or folder-watcher re-ingestion when archiving the active song.

- **Issue #69: Flippable Grimoire Spellbook Sorted by Difficulty (`#grimoire-spellbook-modal`):**
  - Retired the narrow left `<aside id="grimoire-sidebar">`, allowing the 61-key canvas and Spell Highway to maintain full stage width without horizontal squishing.
  - Implemented full-screen pop-up spellbook module overlaying the 16:9 open book art (`assets/images/grimoire/grimoire-open-book.png`).
  - Organized songs into 10 D&D difficulty spreads in order: Cantrip, 1st-Level through 9th-Level spells.
  - Left Page: Displays tier ribbon badge, XP multiplier, tier description, real-time search field, and alphabetical list of spells with BPM and duration.
  - Right Page: Displays comprehensive spell details (tier chip, origin source, tempo, duration, NPS, playable note count, paired backing audio status) and Bardic Annals history (rehearsal count, best mastery, latest trial accuracy, career XP, last played date).
  - Primary CTA `▶ Inscribe on Highway (Load Spell)` loads the spell and closes the tome, returning to the stage ready to play.
  - Empty tier state displays an arcane parchment illustration, "No Spells of this Level Yet", and a 1-click CTA button pointing directly to The Quest Board.
  - Navigation: 3D perspective page flip animations, Previous/Next tier buttons, 10 bookmark tabs/pips, and keyboard shortcut support (`ArrowLeft`/`A`, `ArrowRight`/`D`, and `Escape`).
  - Folder Watcher Integration: Newly ingested `.mid` files live-update the open spellbook and jump directly to the incoming spell's difficulty tier without reopening the book.
  - Contextual Origin Return: Closing the Grimoire seamlessly returns the player to their triggering origin (Tavern Main Menu or Practice Highway).
  - UI/UX Readability & Page Overflow Remediation: Replaced cramped 4-column metric and annals layouts with clean 2x2 grids, giving labels ("Playable Notes", "Career XP") generous horizontal width to eliminate truncation. Tightened `.spellbook-stage` inside the clean ruled parchment (`top: 24.2%; bottom: 27.2%; left: 28.8%; right: 29.2%`) clear of all gold corner filigree and outer borders, locked `.spellbook-container` strictly to 16:9 with `container-type: inline-size` and proportional `cqw` typography/card scaling, shortened tier descriptions and song-row metadata to show fuller song titles, upgraded text to high-contrast iron-gall ink (`#1a0a00`) on illuminated vellum cards, and styled the close button in dark walnut and burnished brass.

- **Issue #71: Theatrical Title Splash Opener ("Press Any Key or Piano Note to Enter"):**
  - Added full-screen atmospheric Title Splash overlay (`#tavern-title-splash`) with crest logo, serif title, subtitle, and pulsing golden entry prompt button.
  - Interactive entry via mouse click, any QWERTY keypress, or physical MIDI `noteon` key strike.
  - Triggers warm C-Major sampler arpeggio (`C3`–`C5`) and primes `Tone.context` / Web Audio immediately with a user gesture to eliminate first-note latency.
  - Automatically bypasses splash when returning to the Tavern mid-session from the Spell Highway.

### Changed
- **Issue #71: Tavern Station Swap, Palette Overhaul & Visual Hierarchy:**
  - Swapped **The Hearth Stage (Continue Practice)** to the upper stage archway framing the lute, reinforcing it as the Hero CTA.
  - Moved **Trainer's Guild (How to Play)** down to the lower floor corner as an unobtrusive onboarding reference.
  - Replaced generic synthwave purple gradients across all station cards, panels, and modals with **Aged Walnut & Smoked Oak** (`rgba(26, 19, 14, 0.94)` / `#221a14`), **Burnished Brass** (`#8a6d2f` / `#d4af37`), **Forest Velvet** (`rgba(22, 38, 28, 0.96)` for The Hearth Stage), and **Toasted Parchment** (`#baab93` / `#f4ebd9`).
  - Established a 3-tier button hierarchy: Tier 1 Hero CTA (The Hearth Stage), Tier 2 Content Hubs (Grimoire & Quest Board), and Tier 3 Utilities (How to Play & Tuning Corner).
  - Added subtle hover glow and `📜` icon hint to the Bard Character Spotlight card to indicate it opens the Bardic Annals.

### Added
- **Issue #52: The Tavern Title Screen & Main Menu Front Door (`#tavern-main-menu`):**
  - Added full-screen Tavern landing hub featuring the 16:9 painterly fantasy backdrop (`tavern-menu-scene.png`), title crest logo (`title-logo-crest-transparent.png`), and interactive stations for Continue Practice, The Grimoire, The Quest Board, Trainer's Guild Orientation, and Audio & Keys settings.
  - Added the Bard Character Spotlight card backed by `bard-profile-banner.png`, displaying live career XP, Level, and Title over the tavern hearth rug.
  - Added the **Bardic Annals modal (`#bard-annals-modal`)** showcasing career highlights (Most Rehearsed Ballad, Masterpiece Incantation, Wild Magic Trial) and the Rehearsal Ledger chronicle.
  - Added the **Trainer's Guild Orientation modal (`#how-to-play-modal`)** for first-run onboarding.
  - Added painterly practice stage backdrop (`practice-stage-backdrop.png`) framing the Spell Highway.
  - Added high-resolution transparent toolbar icons (`assets/images/icons/`).
  - Added responsive percentage-based hotspot positioning on 16:9 canvas with automated card-grid fallback below 950px width.

### Fixed
- **Issue #80: Map Auto-Difficulty to All 10 Spell Levels (`Cantrip` through `9th-Level Spell`):**
  - Unified `calculateSpellDifficulty()` and `SPELLBOOK_TIERS` onto a single canonical 10-tier definition in `renderer.js`, making all 10 D&D difficulty tiers and their XP multipliers (`1.0x`, `1.1x`, `1.2x`, `1.3x`, `1.4x`, `1.5x`, `1.6x`, `1.7x`, `1.8x`, `2.0x`) reachable across contiguous half-open NPS intervals (`< 1.5`, `1.5 to <2.0`, `2.0 to <2.6`, `2.6 to <3.3`, `3.3 to <4.0`, `4.0 to <4.8`, `4.8 to <5.8`, `5.8 to <6.9`, `6.9 to <8.0`, `8.0+ NPS`).
  - Added `.diff-level1`, `.diff-level3`, `.diff-level4`, `.diff-level6`, `.diff-level7`, and `.diff-level8` difficulty badge styles in `styles.css` (using the warm Tavern palette) so all 10 tiers render cleanly in Bar 2.
- **Issue #81: Complete Removal of Remaining Legacy Purple Colors After #71 Palette Overhaul:**
  - Replaced remaining purple gradients, fills, and shadows in `styles.css` across `#tavern-header`, `#spell-scroll-bar`, `.tavern-btn`, `.tavern-select`, `.conservatory-popover`, `.stat-chip`, `.chip-folded`, `.xp-bar-track`, `.center-combo-pill`, `.modal-backdrop`, `.d20-grade-banner`, `.modal-xp-card`, `.modal-stat-box`, `#stage-container`, `.btn-quest-board` (re-themed to warm Notice Board amber-wax `#4f2b11`–`#2e1708` / `#f59e0b`), `.quest-board-card`, `.quest-section-box`, `.quest-text-input`, `.quest-progress-fill`, `.quest-archive-card`, `@keyframes inspirationAuraPulse`, and `.tavern-scene-backdrop` with Obsidian / Smoked Walnut / Burnished Brass / Amber tokens.
  - Replaced legacy purple colors in `renderer.js` canvas-drawn keyboard idle gradients/strokes/labels, non-measure lane guides, folded-note borders, strike-line Inspiration gradient, particle palettes, and inspired XP floating runes with warm ebony/brass/amber-gold equivalents.
  - Updated `main.js` `BrowserWindow` `backgroundColor` from `#0b0914` to Obsidian `#0c0907`.
- **Issue #67: Tavern Main Menu Modal Stacking, Settings Auto-Close & Continue Restore:**
  - Raised modal z-index to 1100 to layer over `.tavern-scene-overlay`.
  - Stopped Settings station click from bubbling to outside-click handler.
  - Restored `lastSongPath` on boot and Continue; auto-load no longer overwrites it.
  - Worst song and career accuracy use `lastAccuracy`; favorite song tie-breaks by recency.
  - Gated MIDI input while Tavern menu is visible.
- **Issue #68: History Storage Keying, XSS Prevention, Focus Management & Scene Hotspots:**
  - Made `song_stats.json` and `SONG_STATS_STORAGE_KEY` the single source of truth for song history, eliminating unbounded profile growth in `bard_profile.json`.
  - Keyed song history on stable content SHA1 hashes (`crypto.createHash('sha1')`) so saving to the Grimoire never splits or duplicates play counts.
  - Added automatic migration and duplicate entry merging on load.
  - Rebuilt Annals Rehearsal Ledger DOM using `createElement` and `textContent` without `innerHTML`.
  - Added dynamic version tag in Tavern footer reading from `package.json`.
  - Added focus management: remember and restore focus, focus first interactive station on open, and added `inert` attribute to background layers during main menu.
  - Added keyboard focus trap cycling `Tab` / `Shift-Tab` inside active modals.
  - Unified wording to "rehearsal(s)" across the app.
  - Added breathing room padding on Bar 1 & Bar 2 to eliminate right-edge window control clipping.

---

## [1.1.2] - 2026-11-07 — Deep-Dive Code Review Remediation (`Fixes #44–#51`)

### Fixed
- **Issue #44 (`High`):** Extracted shared `foldAndDeduplicateHandNotes()` helper used by both `assignSongTracksAndDifficulty()` and `extractGrimoireEntryFromBuffer()` so Grimoire cards and the Active Spell HUD always report identical octave-folded note counts, NPS, and Spell Level tiers.
- **Issue #45 (`High`):** Updated the held-key arrival check (`isFreshEarlyPress`) in `animationLoop()` to track `firstStrikeMs`, `lastStrikeMs`, and `hasSlowRoll`, validate `100ms` chord rolls (`isCleanChordRoll`) using the same rules as `evaluateStrikeZoneInput()`, and update `setStrikeStatusBadge()`.
- **Issue #46 (`High`):** Updated Arcade Mode (`Wait Mode: OFF`) in `animationLoop()` to cluster earliest unsatisfied player notes via `getNextUnsatisfiedStrikeGroup()` so unstruck staggered chords expire atomically once per chord rather than firing multiple Spell Chain breaks across consecutive frames, and updated `setStrikeStatusBadge('fumble', ...)`.
- **Issue #47 (`Medium`):** Reset `songSessionStats` (`resetSongSessionStats()`) when `startPlayback()` rewinds a finished song to the start, and reset `songSessionStats.hasShownEndModal = false` when scrubbing `#song-progress-slider` backwards so the Post-Song Performance Check Modal opens reliably on subsequent playthroughs.
- **Issue #48 (`Medium`):** Updated `saveActiveSpellToGrimoire()` to copy any paired backing audio track (`currentSong.backingAudioPath`) into `./Imports/` alongside the saved `.mid` file, and passed `{ preserveTriggeredAtTarget: true }` in `assignSongTracksAndDifficulty()`.
- **Issue #49 (`Medium`):** Updated `python_ml/transcribe_quest.py` to support 8-bit, 16-bit, 24-bit, and 32-bit PCM `.wav` files in `read_wav_mono_float()` and `convert_audio_to_pcm_wav()`, and ensured `write_standard_midi_file()` always writes a valid non-empty primary track with tempo metadata.
- **Issue #50 (`Medium`):** Added `clearAllHeldInputNotes()` and invoked it inside `resetPlaybackToStart()` to clear `pressedQwertyKeys`, `activeNotes`, `sustainedNotes`, and mouse state when loading a new song or restarting playback.
- **Issue #51 (`Low`):** Dismissed open Conservatory popovers on `canvas` `mousedown` and refined `renderGrimoireSidebar()` `.active-spell` matching to compare resolved `filePath` values when available.

---

## [1.1.1] - 2026-11-07 — Post-Overhaul Code Review Remediation (`Fixes #31–#38`)

### Fixed
- **Issue #31 (`High`):** Added `syncBackingAudioElement(currentTime)` and invoked it in `animationLoop`, `btnBackingBand`, `btnWaitMode`, `songProgressSlider`, and `resetPlaybackToStart()` so synced `.wav`/`.mp3` backing audio (`backingAudioEl`) automatically pauses while frozen in Wait Mode (`isWaitingForStrike`) or when `🎸 Band: OFF` is toggled mid-song, and resumes seamlessly in sync when unlocked.
- **Issue #32 (`High`):** Updated `evaluateStrikeZoneInput()` with `hasUpcomingPlayerNoteMatchingMidi()` so that in Arcade Mode (`Wait Mode: OFF`), striking the next note inside its `130ms` early-strike window while an unhit note sits in the `25ms` late-grace tail (`[currentTime - 0.025, currentTime)`) expires the missed note once and cleanly locks the upcoming note instead of double-penalizing the player.
- **Issue #33 (`High`):** Added `isAnyModalOpen()` to the global capture-phase `keydown` handler in `renderer.js` so `Escape` closes `#performance-check-modal` and `#quest-board-modal`, and `Spacebar` / `Z` / `X` / `A`–`;` keyboard inputs are blocked from triggering background transport or piano notes while a modal dialog is open.
- **Issue #34 (`Medium`):** Updated `tryAutoLoadWorkspaceMidi()` to automatically invoke `loadBuiltInDemoSpell()` when no workspace or `./Imports/` `.mid` file is found on startup so a fresh clone always boots with *Cantrip of the Dawn* ready to play.
- **Issue #35 (`Medium`):** Enforced `min-width: 175px` on `#spell-metadata-panel`, `min-width: 90px` on `.spell-title-group`, and responsive `@media (max-width: 1280px)` rules in `styles.css` so `#spell-name-display` never collapses to `0px` at `1024px–1200px` window widths.
- **Issue #36 (`Medium`):** Preserved `autoTriggered` state for notes up to `currentTime` in `resetSongProgressFlags(targetTime, { preserveTriggeredAtTarget: true })` during mid-song practice mode switches, restored `lastNonPreviewPracticeMode` when re-enabling `Wait: ON` from `Listen Only`, and displayed `'Listen Only Mode (Auto-Playing Both Hands)'` on restart when in `preview` mode.
- **Issue #37 (`Medium`):** Parsed `beatsPerMeasure` from `midiData.header.timeSignatures` onto `currentSong` for dynamic measure-line rendering (`b % beatsPerMeasure === 0`) in `drawFallingSpellHighway()`, and passed `file.path || null` to `parseMidiBuffer()` in both file-picker and drag-and-drop handlers so paired backing audio is discovered.
- **Issue #38 (`Low`):** Updated `start.bat` to check local `node_modules` and `%LOCALAPPDATA%` before falling back to hardcoded paths or `npx electron`, displayed `'—'` instead of `100.0%` accuracy in `#performance-check-modal` when `totalAttempts === 0`, and revoked temporary `Blob` URLs inside `grandPianoSampler`'s `onload` callback.

---

## [1.1.0] - 2026-11-07 — Phase 10: 2-Bar Conservatory UI/UX Overhaul (`Fixes #18–#22`)

### Added & Changed
- **Epic #22 & Issue #18 — 2-Bar Conservatory Layout & `⚙ Audio & Keys` Popover (`index.html`, `styles.css`, `renderer.js`):**
  - Collapsed the 7-row top chrome into two sleek, non-wrapping bars (`#tavern-header` + `#spell-scroll-bar`), reclaiming vertical screen height so the 60 FPS Spell Highway and 61-key piano occupy **~82% of the viewport**.
  - Added the **`⚙ Audio & Keys` popover (`#settings-popover`)** housing `Instrument Tone`, `Master Volume`, `Note Fall Speed`, `Highway MIDI Track`, `QWERTY Range (Z/X)`, `Show [A]–[;] Key Labels`, `Sustain Pedal`, and `Active Glyphs`, closing on outside click or `Escape`.
- **Issue #19 — Zero Note-Lane Occlusion (Inline Bardic Character Banner + Translucent Center Highway HUD):**
  - Moved the opaque 345px `#litrpg-hud-card` out of the upper-right Spell Highway (`F5–C7`) and embedded it into Bar 1 as a *Baldur's Gate 3*-style inline **Bardic Character Banner** (`LVL`, `Bardic Rank`, inline `XP Progress Bar`, `Total XP`, and `🏆 Rank & Stats`).
  - Added a translucent, `pointer-events: none` **Top-Center Highway HUD Pill (`#highway-center-hud`)** displaying live `Spell Chain`, `Effective XP Multiplier`, `Wait Mode / Strike Zone Target` (`⏳ Waiting: ...`), and `Bardic Inspiration` right where the player's eyes focus on the highway without blocking a single note lane across `C2–C7`.
- **Issue #20 — Unified 1-Click Practice Hand Selector (`#practice-mode-select`):**
  - Replaced the separate `Hands` + `Accompaniment` dropdowns on Bar 2 with a single 1-click **`Practice` selector (`#practice-mode-select`)**:
    - `🙌 Both Hands (RH Gold + LH Blue)`
    - `🤚 Right Hand + Auto Left Hand`
    - `🤚 Right Hand Solo (Mute Left)`
    - `左手 Left Hand + Auto Right Hand`
    - `左手 Left Hand Solo (Mute Right)`
    - `🎧 Listen Only (Auto-Play Both)`
- **Issue #21 — Spell Scroll Inspector (`ⓘ Details`) Popover & Smart QWERTY Key Label Toggle:**
  - Moved diagnostic MIDI stats (`NPS`, `BPM`, `T1 (RH Gold)`, `T2 (LH Blue)`, `Band Tracks`, `Octave Folded`) and the `+25 Spell Chain Boost` testing shortcut into the **`ⓘ Details` popover (`#spell-details-popover`)** next to the Active Spell title and difficulty badge.
  - Added `#toggle-qwerty-labels` (`Show [A]–[;] Key Labels`), which automatically hides `[A]–[;]` key labels when a physical Web MIDI keyboard is connected and shows them when using Mouse/QWERTY or pressing `Z`/`X`.

---

## [1.0.1] - 2026-11-07 — Rhythm-Game & Piano-Pedagogy QA Remediation (`Fixes #9–#17`)

### Fixed
- **Issue #9 (`High`):** Prevented held keys (`consumedByStrikeGroup`) and Sustain Pedal (`sustainedOnly: true`) notes from auto-clearing subsequent notes of the same pitch in Wait Mode, requiring genuine re-articulation on repeated notes while preserving the `130ms` early-strike window.
- **Issue #10 (`High`):** Held auto-played Accompaniment (`Track 2`) and Backing Band triggers at `anchorTime` while frozen in Wait Mode until the player unlocks the gated chord so both hands sound together on strike.
- **Issue #11 (`High`):** Enabled off-key strike penalties inside the strike window in Arcade Mode (`Wait Mode: OFF`) and prevented staggered missed chords from firing multiple Spell Chain breaks across consecutive frames.
- **Issue #12 (`High`):** Ignored duplicate re-strikes of already-locked chord pitches during a roll and wired `!group.hasSlowRoll` into `isCleanChordRoll` so 3- and 4-note rolled chords within `100ms` per finger register reliably.
- **Issue #13 (`Medium`):** Moved backing audio copy before `.mid` creation in `python_ml/transcribe_quest.py` and added late backing-audio detection in `scanWatchedDirectories()` so The Grimoire never misses paired `.wav`/`.mp3` files.
- **Issue #14 (`Medium`):** Deduplicated simultaneous same-pitch notes (within `25ms` on the same hand) produced by 61-key Octave Folding (`foldAndFormat`) to prevent `2x` XP inflation and `Tone.Sampler` phasing.
- **Issue #15 (`Medium`):** Replaced per-note `ctx.createLinearGradient()` and unconditional `shadowBlur` inside `drawFallingSpellHighway()` with a two-tone body + top specular cap and strike-line-only glow (`0` gradient allocations per frame).
- **Issue #16 (`Medium`):** Added a `window.addEventListener('blur')` handler to release held QWERTY and mouse keys when switching windows (`Alt+Tab`).
- **Issue #17 (`Low`):** Added a `window.addEventListener('beforeunload')` handler to terminate `activeQuestChildProcess` if the window closes or reloads mid-transcription.

---

## [1.0.0] - 2026-11-07 — First Official Release (Complete 9-Phase MVP + Code Review Remediation)

### Added & Changed
- **First Official Release (`v1.0.0`):** Packaged standalone Windows x64 desktop build (`College of Keys.exe`) combining all 9 verified MVP phases and post-MVP code review polish.
- **Unobstructed Spell Highway & Live On-Key QWERTY Octave Indicator (`index.html`, `styles.css`, `renderer.js`):**
  - Removed the floating `#phase1-helper-banner` instruction overlay so the 60 FPS Spell Highway canvas is 100% unobstructed.
  - Added a top-header **`QWERTY: C4–E5`** status pill (`#qwerty-pill`) with `Z ◀` and `▶ X` octave buttons, capture-phase `KeyZ`/`KeyX` handling, and on-key `[A]`–`[;]` labels + gold range bar on the 61-key piano that visibly slide across octaves (`C2–E3` $\leftrightarrow$ `C6–C7`) with floating canvas runes when shifting.

### Fixed (`Fixes #1–#8`)
- **Issue #1 (`H1`):** Preserved `playbackState.activeStrikeGroup` across frames in Arcade Mode (`Wait Mode: OFF`) until `proposedTime > anchorTime + 0.18s` so 100ms chord roll forgiveness works in Arcade Mode as well as Wait Mode.
- **Issue #2 (`H2`):** Added live `#qwerty-octave-label` HUD pill + on-key QWERTY range indicator and floating canvas rune feedback when pressing `Z`/`X` to shift octaves.
- **Issue #3 (`H3`):** Updated global `keydown` handler (capture phase) and control `.blur()` handlers so `Spacebar` (Play/Pause), `Z`/`X`, and QWERTY keys continue working immediately after adjusting sliders or dropdowns.
- **Issue #4 (`M1`):** Paused synchronous `1.8s` background directory polling (`scanWatchedDirectories`) while `playbackState.isPlaying === true` to prevent Google Drive metadata sync hitches during 60 FPS gameplay.
- **Issue #5 (`M2`):** Cached canvas dimensions (`cachedCanvasWidth`, `cachedCanvasHeight`) and pre-allocated shared vertical `CanvasGradient` objects (`cachedKeyGradients`) in `computeKeyGeometry()`, eliminating `3,660` per-second `CanvasGradient` allocations and per-frame `getBoundingClientRect()` layout reads in `renderCanvas()`.
- **Issue #6 (`M3`):** Unified `extractGrimoireEntryFromBuffer()` with `assignSongTracksAndDifficulty('auto-piano')` (`isPianoCandidateTrack`, `areTracksDuplicates`, Treble+Bass pairing, and `activeDuration`) so Grimoire cards and the Spell Inspector HUD report identical note counts and NPS.
- **Issue #7 (`M4`):** Connected `backingAudioEl.volume` dynamically to the `#master-volume` dB slider (`getBackingAudioVolumeFromSlider()`) and updated `removeGrimoireEntry()` to unlink paired `.wav`/`.mp3` backing audio files when deleting an imported spell.
- **Issue #8 (`L2` & `L3`):** Restricted Electron `setPermissionRequestHandler` / `setPermissionCheckHandler` in `main.js` to `['midi', 'midiSysex', 'media']` and bumped `package.json` version to `1.0.0`.

---

## [0.9.0] - 2026-11-06 — Phase 9: "The Quest Board" (In-App YouTube-to-MIDI Sourcing & External Archive Quick-Links)

### Added
- **In-App Quest Board Modal & Toolbar Trigger (`index.html`, `styles.css`, `renderer.js`):**
  - Added `🔮 Quest Board` button (`#btn-open-quest-board`) in the top Spell Scroll Bar and built the `#quest-board-modal` dialog.
  - Added YouTube URL / local audio path input (`#quest-youtube-url`), optional custom spell title (`#quest-custom-title`), `🔮 Transcribe YouTube Spell` button, and a 1-click `⚡ Run ML Self-Test (2s)` button.
  - Added `runQuestBoardTranscriber()` using `child_process.spawn` to run `python_ml/transcribe_quest.py` in the background, parsing `[QUEST_STATUS]` JSON lines into an animated progress bar (`#quest-progress-fill`), live stage badge (`#quest-status-badge`), console log (`#quest-log-output`), automatic `./Imports/` Grimoire ingestion, and a 1-click `▶ Load "<Title>" Now` button (`#btn-quest-load-result`).
- **Synced Backing Audio Playback (`renderer.js`):**
  - Paired `.wav`/`.mp3`/`.ogg`/`.m4a` backing tracks in `./Imports/` now synchronize and play automatically when **`🎸 Backing Band: ON`** is enabled.
- **External Bardic Archive Quick-Links (`renderer.js`):**
  - Added 1-click cards in The Quest Board that open the system's default browser (`electron.shell.openExternal`) to **BitMIDI** (`https://bitmidi.com`), **VGMusic** (`https://www.vgmusic.com`), and **YouTube** (`https://www.youtube.com`).

---

## [0.8.0] - 2026-11-06 — Phase 8: Decoupled Python ML Pipeline (`yt-dlp` + `basic-pitch` / Polyphonic Audio-to-MIDI CLI)

### Added
- **Standalone Python ML Extraction Pipeline (`python_ml/transcribe_quest.py`, `python_ml/requirements.txt`):**
  - Added decoupled CLI supporting YouTube URLs (`yt-dlp`), local audio files (`.wav`/`.mp3`/`.flac`), and `--self-test` mode, outputting both `.mid` spell scrolls and synced `.wav` backing audio directly into `./Imports/`.
  - Implemented 2-tier polyphonic audio-to-MIDI transcription: uses Spotify `basic-pitch` (`basic_pitch.inference.predict_and_save`) when available, and seamlessly falls back to a built-in polyphonic spectral harmonic transcriber (`transcribe_wav_polyphonic`) + pure-Python SMF Format 1 `.mid` writer (`write_multi_track_midi`) for native Python 3.14 support.
  - Emits structured `[QUEST_STATUS] {...}` JSON progress updates on `stdout` for Phase 9's in-app Quest Board.
- **Windows Batch Launchers & Documentation (`python_ml/setup_ml_env.bat`, `python_ml/run_transcriber.bat`, `python_ml/README.md`):**
  - Added 1-click setup (`setup_ml_env.bat`) and CLI runner (`run_transcriber.bat`) that auto-detect the local Python 3.14 installation (`%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe`).

---

## [0.7.0] - 2026-11-06 — Phase 7: UI Polish & Arcane Strike-Line Particle Bursts

### Added
- **60 FPS Strike-Line Particle Bursts, Shockwaves & Floating XP Runes (`renderer.js`):**
  - Added `spawnKeyParticleBurst()`, `spawnFloatingCanvasRune()`, and `updateAndDrawStrikeParticles()` rendering 4-point arcane star runes, diamonds, glowing orbs, expanding elliptical shockwave rings, and rising `+XP` / `⚡ ROLL!` text at the strike line on every note hit and free-play key press.
  - Added dynamic particle color palettes for **Track 1 (Radiant Gold)**, **Track 2 (Eldritch Blue)**, **100ms Clean Chord Rolls (Emerald-Gold Nova)**, and **50+ Bardic Inspiration (Astral Magenta & Gold)**, plus subtle shimmer bursts on auto-played accompaniment notes.
  - Added `updateAndDrawAmbientMotes()` rendering 28 gently drifting golden and cyan arcane dust motes across the Spell Highway backdrop.
- **Tavern Dark Mode Visual Polish (`styles.css`, `index.html`):**
  - Added `@keyframes arcaneCrestPulse` and `@keyframes inspirationAuraPulse`, stage vignette depth shadowing, and illuminated brass/gold header and button treatments.

---

## [0.6.0] - 2026-11-06 — Phase 6: The Grimoire (Local Song Library & `Imports/` Folder Watcher)

### Added
- **The Grimoire Spellbook Sidebar (`index.html`, `styles.css`, `renderer.js`):**
  - Added collapsible left-hand `#grimoire-sidebar` (`📖 The Grimoire`) with dynamic 61-key canvas resizing (`computeKeyGeometry`), title search (`#grimoire-search-input`), and D&D Spell Level filter (`#grimoire-filter-select`).
  - Renders interactive Spell Cards showing Title, Spell Level badge, XP multiplier, NPS, BPM, Duration, and Source tag (`Imports/`, `Test Library`, `Built-In`), with 1-click loading onto the Spell Highway.
- **Active `./Imports` Folder Watcher & Local Persistence (`renderer.js`):**
  - Automatically creates and watches `./Imports/` using `fs.watch` paired with a `1.8s` directory scanner (`scanWatchedDirectories`) for 100% reliability on virtual/cloud drives, plus auto-detects paired backing audio files (`.mp3`/`.wav`/`.ogg`/`.m4a`).
  - Added `💾 Save Active Spell to Grimoire`, `📂 Open Imports/` (opens folder in Windows Explorer via `electron.shell.openPath`), and a 1-click **`⚡ Drop Test .mid in Imports/`** helper (`dropTestMidiIntoImports`) that writes fresh playable D&D Bard `.mid` scrolls directly into `./Imports/` to verify real-time watcher ingestion and `#grimoire-toast` notifications.

---

## [0.5.0] - 2026-11-06 — Phase 5: LitRPG Gamification UI (Combos, Bardic Inspiration, XP & Titles)

### Added
- **LitRPG Bardic Progression & Spell Chain HUD (`index.html`, `styles.css`, `renderer.js`):**
  - Added floating top-right `#litrpg-hud-card` displaying **Bardic Level (`LVL 1+`)**, **Bardic Title** (*Tavern Busker* $\rightarrow$ *College Initiate* $\rightarrow$ *Wandering Minstrel* $\rightarrow$ *Court Virtuoso* $\rightarrow$ *Spell-Singer* $\rightarrow$ *Grand Maestro*), **Total Career XP**, animated **Level XP Bar** (`1,000 XP` at Level 1 scaling `1.5x` per level), **Spell Chain** combo counter, and **Effective XP Multiplier**.
- **LitRPG XP & Bardic Inspiration Engine (`renderer.js`):**
  - Implemented exact PRD XP formula: `+10 XP` base per clean note, or `+2 XP` base ("Fumbled Component") when paused `> 2.0s` in Wait Mode, multiplied by the Spell Level difficulty multiplier (`1.0x`–`2.0x`) and **Bardic Inspiration (`2.0x` at `50+` Spell Chain)**.
  - Added **Bardic Inspiration (`50+` Streak)** visual glow on both the HUD card and the canvas Strike Zone line, plus a `+25 Chain` mini testing button on the HUD card.
  - Added dual persistence (`localStorage` + local `bard_profile.json`) so XP, Level, Title, and Career Best Chain persist across sessions.
- **Post-Song "Performance Check" Modal (`#performance-check-modal`):**
  - Automatically opens when a song finishes (or anytime via the `🏆 Performance Check` toolbar button), presenting a D&D 5E D20 Performance Roll (`1–20`), Level-Up celebration banner, XP bar, and 6-stat breakdown (Song XP, Accuracy %, Max Spell Chain, Clean Notes, Fumbled Notes, and 100ms Chord Rolls).

---

## [0.4.0] - 2026-11-06 — Phase 4: Wait Mode & 100ms Chord Forgiveness ("The Roll")

### Added
- **Wait Mode Engine & Strike-Zone Collision Gating (`renderer.js`, `index.html`, `styles.css`):**
  - Added `⏳ Wait Mode: ON / OFF` toggle button in the transport bar (`ON` by default for practice).
  - Implemented onset-based chord clustering (`CHORD_CLUSTER_WINDOW_SEC = 0.045s`) so `currentSongTime` freezes strictly at the next unplayed note or chord onset (`getNextPlayerChordGate`) without forcing the player to re-strike already-sustained notes.
  - Added auto-switching from `Auto-Play Both (Preview)` to `Auto-Play Other Hand` when Wait Mode is toggled ON so the player actively controls their chosen hand(s).
- **100ms Chord Roll Forgiveness (`CHORD_GRACE_PERIOD_MS = 100ms`):**
  - Tracks `firstHitPerfMs` and `lastRollDeltaMs` across multi-note chords (`processWaitModeNoteInput`), rewarding chords rolled within the `100ms` human grace window (`⚡ Clean 100ms Roll!`) while locking already-struck notes (`satisfiedPitches`) in **Emerald Green (`#4ade80`)** on both the falling glyphs and the 61-key strike line.
  - Tracks Wait Mode pause duration (`> 2.0s` `Fumbled Component` threshold) and displays real-time chord prompts (`⏳ Waiting: ...`) in the `#strike-zone-status` HUD pill.

---

## [0.3.0] - 2026-11-06 — Phase 3: The Spell Highway (60 FPS), Accompaniment & Backing Band

### Added
- **60 FPS Falling Spell Highway (`renderer.js`):**
  - Implemented `requestAnimationFrame(animationLoop)` driving continuous falling note interpolation ($y = \text{strikeLineY} - (\text{noteTime} - \text{currentTime}) \times \text{fallSpeed}$).
  - Rendered **Track 1 (Right Hand / Lead)** in glowing **Radiant Gold (`#ffd700`)** and **Track 2 (Left Hand / Accompaniment)** in glowing **Eldritch Blue (`#00e5ff`)**, with scrolling measure/beat grid lines, note-name labels inside glyphs, and live strike-line key guide highlights on the 61-key piano.
- **Transport, Tempo & Timeline Scrubber (`index.html`, `styles.css`, `renderer.js`):**
  - Added `▶ Cast Spell` / `⏸ Pause` button (with `Spacebar` shortcut), `⏮ Restart`, interactive timeline scrubber (`#song-progress-slider`), practice tempo selector (`0.5x`, `0.75x`, `1.0x`, `1.25x`), and note fall speed selector (`Slow`, `Normal`, `Fast`).
  - Added automatic detection and loading of any `.mid` test file in the project root on startup.
- **Hand Isolation & Accompaniment Routing (`renderer.js`):**
  - Added `Hands` selector (`Both (T1 Gold + T2 Blue)`, `Track 1 Only (RH Gold)`, `Track 2 Only (LH Blue)`).
  - Added `Accompaniment` selector (`Auto-Play Other Hand`, `Mute Other Hand`, `Auto-Play Both (Preview)`) so `Tone.Sampler` automatically plays the unselected hand (or both hands in preview mode) as notes cross the strike line.
- **Rock Band-Style Backing Band Toggle (`renderer.js`):**
  - Added `🎸 Backing Band: ON / OFF` button and a dedicated 24-voice `backingBandSynth` (`Tone.PolySynth`) that synthesizes non-piano MIDI backing tracks in sync with the highway or mutes them for solo piano practice.

### Fixed
- **Duplicate MIDI Track Deduplication & Treble/Bass Hand Pairing (`renderer.js`):**
  - Many GM/karaoke `.mid` files (such as `John_Legend_All_Of_Me.mid`) duplicate the Right Hand (`856` notes) and Left Hand (`222` notes) onto a second MIDI channel for volume, which previously caused both `T1 (RH)` and `T2 (LH)` to select the two identical `856`-note Right Hand tracks and draw Gold directly over Blue.
  - Added `areTracksDuplicates()` detection and register-aware Treble (`avgPitch >= 62`) + Bass (`avgPitch < 62`) piano track pairing so `T1 (RH Gold)` loads the `856`-note Right Hand and `T2 (LH Blue)` loads the `222`-note Left Hand.

---

## [0.2.0] - 2026-11-06 — Phase 2: MIDI Parsing, 61-Key Octave Folding & Auto-Difficulty

### Added
- **Local `.mid` File Upload, Drag-and-Drop & Built-in Demo Spell (`index.html`, `renderer.js`, `styles.css`):**
  - Added the **Spell Scroll Bar** with `Load MIDI Spell (.mid)`, full-window drag-and-drop `.mid` support, and a 1-click `Load Demo Spell` button (*Ballad of the Silver Flagon.mid*).
- **Non-Destructive Multi-Track MIDI Parser (`renderer.js`):**
  - Integrated `@tonejs/midi` (`parseMidiBuffer`) to extract tempo (BPM), time signature, duration, and all active tracks.
  - Added automatic Piano Track candidate detection (pairing Right Hand `Track 1` in Radiant Gold and Left Hand `Track 2` in Eldritch Blue, or splitting single-track files at Middle C `MIDI 60`).
  - Added a **Highway Track Selector Dropdown** allowing any track in a multi-track MIDI file to be played on the 61-key highway while preserving all remaining tracks as `backingBandTracks` for Phase 3's Rock Band play-along mode.
- **61-Key Octave Folding Engine (`foldMidiNoteDetails`):**
  - Automatically transposes any note `< C2` (`MIDI 36`) up by `+12` semitones and any note `> C7` (`MIDI 96`) down by `-12` semitones until all playable notes fit `[36, 96]`, tracking total folded note count in the HUD.
- **D&D 5E Spell Level Auto-Difficulty (`calculateSpellDifficulty`):**
  - Computes Notes Per Second (`NPS`) across playable tracks and assigns D&D 5E Spell Level badges and XP multipliers (`Cantrip 1.0x`, `2nd-Level Spell 1.2x`, `5th-Level Spell 1.5x`, `9th-Level Spell 2.0x`).
- **Static Canvas Spell Preview (`drawStaticParsedNotesPreview`):**
  - Renders a color-coded preview of the parsed and octave-folded notes above the 61-key piano (`Track 1` = Radiant Gold, `Track 2` = Eldritch Blue, purple trim on octave-folded notes).

### Fixed
- **Upper-Register Grand Piano Warmth (`renderer.js`):**
  - Added a 3-band EQ (`Tone.EQ3`: `+2.5 dB` warm low-body below `260 Hz`, `-8.5 dB` high-shelf cut above `2.2 kHz`), a `3.1 kHz` `-12 dB/oct` low-pass filter (`Tone.Filter`), and progressive upper-register hammer velocity scaling above `C4` (`MIDI 60`) to eliminate shrillness on `C5`–`C7` keys.

---

## [0.1.0] - 2026-11-06 — Phase 1: Electron Skeleton & Audio

### Added
- **Electron Application Shell (`main.js`, `package.json`, `start.bat`):**
  - Configured the `1440x900` Tavern Dark Mode desktop window.
  - Added automatic Chromium permission handlers (`setPermissionRequestHandler` & `setPermissionCheckHandler`) for `midi` and `midiSysex` so Web MIDI controllers connect without browser prompts.
  - Added `start.bat` launcher that clears `ELECTRON_RUN_AS_NODE` for reliable launching from any terminal or IDE.
- **61-Key Arcane Piano Canvas (`renderer.js`):**
  - Built pixel-accurate 61-key layout (`C2` / MIDI 36 through `C7` / MIDI 96: 36 white keys and 25 black keys) on a responsive HTML5 Canvas (`#spell-canvas`).
  - Created shared `keyGeometry[36..96]` lookup table for both keyboard rendering and upcoming Phase 3 falling notes.
  - Added Radiant Gold key-press glow, octave labels (`C2`–`C7`), strike-line glow separator, and vertical octave lane guides.
- **Native Web MIDI + Mouse/QWERTY Input (`renderer.js`):**
  - Integrated `navigator.requestMIDIAccess()` with real-time hot-plug detection (`onstatechange`) and a manual Rescan MIDI button (`↻`).
  - Added explicit handling for both `0x80` (`NoteOff`) and `0x90` (`NoteOn`) with `velocity === 0` to prevent stuck keys on physical 61-key controllers.
  - Added physical Sustain Pedal (`CC 64` / `0xB0`) support.
  - Added Mouse click/drag key playing and QWERTY keyboard fallback (`A`–`;` white keys, `W`–`P` black keys, `Z`/`X` octave shift).
- **Zero-Latency Sampled Grand Piano & Polyphonic Audio Engine (`renderer.js`, `vendor/Tone.js`, `assets/samples/piano/`):**
  - Integrated `Tone.Sampler` backed by 22 local Yamaha C5 Salamander Grand Piano multi-samples (`A1`–`C7`) for an authentic acoustic **Tavern Grand Piano** tone, with `Tone.context.lookAhead = 0` for `<10ms` live response.
  - Added 3 additional FM/AM/Additive synth presets (*Arcane Lute-Harp*, *Cathedral Pipe Organ*, *Eldritch Warm Pad*) and Master Volume control.
- **Project Documentation & Tracking (`README.md`, `CHANGELOG.md`, `Gemini.md`, `context.md`, `progress.md`, `.gitignore`):**
  - Documented the 9-phase MVP roadmap, Rock Band-style Backing Band play-along architecture, open-source piano trainer benchmarks (`MIDIano`, `Sightread`, `Tone.js`, `basic-pitch`), and Post-Phase 9 Backlog.
