# Codebase Sweep Findings (v1.13.0 on main)

> **Resolution Status (2026-12-01):** All 56 findings below (`#196`–`#251`) have been resolved across milestones **`v1.13.1`** (`#196`, `#197`, `#209`–`#211`, `#219`, `#220`, `#238`, `#239`), **`v1.13.2`** (`#201`–`#203`, `#224`, `#231`–`#233`, `#244`, `#250`), **`v1.13.3`** (`#204`–`#206`, `#208`, `#216`–`#218`, `#222`, `#249`), **`v1.13.4`** (`#198`–`#200`, `#212`–`#214`, `#229`, `#248`), **`v1.13.5`** (`#207`, `#215`, `#221`, `#223`, `#225`, `#226`, `#230`, `#234`–`#237`), and **`v1.14.0`** (`#227`, `#228`, `#240`–`#243`, `#245`–`#247`, `#251`).

Full read-only codebase audit of `kiyoshithekidd/college-of-keys` (`main` at commit `e0b0d42`, release `v1.13.0`, sweep date `2026-11-27`). Every finding below was verified directly in the source tree and logged as an individual GitHub issue (`#196`–`#251`).

---

## Problems (44 issues: `#196`–`#239`)

### Critical (2)
- **#196** | Problem | [Critical] | notation | Fractional MusicXML `<sound tempo>` or `<metronome>` values between 0 and 0.5 round BPM to 0 and hang the renderer in an infinite loop.
- **#197** | Problem | [Critical] | Grimoire | Partial `saveBundleRecord` calls overwrite `<Base>.bundle.json` sidecars from an empty central store entry, wiping separated stem paths, `loudnessGainDb`, `karaokeKeyShiftSemitones`, and `vocalMix`.

### High (14)
- **#198** | Problem | [High] | Python ML | Known-lyrics forced alignment crashes 100% of the time with `TypeError` (`angled=True` passed to `_format_lrc_ts`) on both CUDA and CPU passes and formats unbracketed LRC lines.
- **#199** | Problem | [High] | Python ML | Pre-CREPE De-Reverb and Mel-Band RoFormer are bypassed in Full-Song CREPE melody extraction, non-6-stem runs, and `--audio-only --split-stems` bundles.
- **#200** | Problem | [High] | Python ML | `setup_ml_env.bat` never creates `python_ml/.venv`, prefers Python 3.14 ahead of 3.10–3.12, masks failed `requirements.txt` installs behind `--no-deps basic-pitch`, and lacks `setuptools<81` and `faster-whisper`.
- **#201** | Problem | [High] | Grimoire | `extractGrimoireEntryFromBuffer` calls undefined `isGrimoireFavorite` on `.txt` vocal charts, throwing `ReferenceError` and dropping all `.txt` charts from The Grimoire.
- **#202** | Problem | [High] | karaoke | Switching to Karaoke Mode calls undefined `setWaitModeEnabled`, leaving Wait Mode enabled to freeze playback at Note 1 and penalizing unplayed piano notes when Wait Mode is off.
- **#203** | Problem | [High] | karaoke | Loaded `.txt` vocal charts omit core `currentSong` fields (crashing Capo, MIDI Hygiene, Spell Inspector, and Song Bundles), leave stale HUD/loop state, and sort all `.txt` tiers into Cantrip.
- **#204** | Problem | [High] | Grimoire | Grimoire 30-second Piano MIDI Preview fails on the Built-In Demo, MusicXML/MXL files, and `.txt` charts due to return-shape mismatches, and plays silently on Hardware MIDI Output because `slicePreviewNotes` strips MIDI pitch numbers.
- **#205** | Problem | [High] | Grimoire | Hall of Legends 80% note-coverage anti-exploit check is bypassed on every MIDI/MusicXML song because `currentSong.totalNotes` is never set (`0`), allowing 1-note end-of-song scrubs to claim 100% Personal Records.
- **#206** | Problem | [High] | Grimoire | String `spellLevel` values evaluate to `NaN` in Bard Colleges and Campaign Tour (breaking tier recommendations and venue difficulty sorting), missing `difficulty.index` blocks 9th-Level `archmages-trial`, and Act I Campaign falsely unlocks `Headliner`.
- **#207** | Problem | [High] | highway | Opening Arcane Drills from Karaoke Mode leaves the Dojo overlay hidden (`display: none`) while intercepting piano input, and starting song playback while Drills is open swallows all highway strikes.
- **#208** | Problem | [High] | Grimoire | Closing the Performance Check modal (`Escape` / Close) before the 3D d20 finishes tumbling skips `onSettled`, forfeiting d20 Bonus XP and stranding active Campaign Venue Gigs.
- **#209** | Problem | [High] | startup | Missing CSS definitions for `.modal-card`, `.modal-header`, `.modal-title`, `.modal-subtitle`, and `.tavern-input` leave 4 major modals without card surfaces/scrollbars and leave OMR/Setlist text inputs unstyled white.
- **#210** | Problem | [High] | startup | `#import-save-confirm-modal` and `#boo-off-modal` inherit `z-index: 100` instead of `1450`, rendering invisible behind `#tavern-main-menu` (`z-index: 1000`) while trapping focus.
- **#211** | Problem | [High] | startup | `npm test` runs against the user's live Electron `userData` (`localStorage`), omits `grimoire_library.json` from backup/restore, and skips JSON store restoration if an Electron DOM check rejects.

### Medium (17)
- **#212** | Problem | [Medium] | Quest Board | Enqueued Quest Board FIFO jobs drop `vocalSepPreset`, `dereverbVocals`, and `lyricsLang`, `--lyrics-file` has zero UI wiring, and Python `warning`/`lyrics`/`converting_audio` stages regress progress UI.
- **#213** | Problem | [Medium] | Python ML | Cancelling OMR or killing Python jobs orphans grandchild `homr`/`demucs` processes on Windows/POSIX and leaks multi-hundred-MB temporary PNG/WAV folders and unarchived `Imports/*_stems/` files.
- **#214** | Problem | [Medium] | Quest Board | `downloadYoutubeAudioOnlyForBundle` sets `activeQuestChildProcess` without draining `questJobQueue` on completion, stalling queued transcription jobs forever.
- **#215** | Problem | [Medium] | highway | Dragging `#song-progress-slider` and releasing the mouse button outside the slider element leaves `playbackState.isScrubbing` stuck `true` for the rest of the session.
- **#216** | Problem | [Medium] | Grimoire | Starting a custom Tavern Setlist during an active Campaign Venue Gig fails to clear `activeCampaignVenueId` (allowing a 1-song Cantrip setlist to clear Act IV), and Karaoke Mode strands setlist progression.
- **#217** | Problem | [Medium] | Grimoire | Un-debounced `fs.watch` events run synchronous directory scans and MIDI parses during active 60 FPS gameplay, 1.8s polling re-runs bundle FS lookups on unchanged files, `grimoire_library.json` is never read to warm metadata, and newly ingested files clobber paused songs.
- **#218** | Problem | [Medium] | Grimoire | Dropping a playable file while `#tavern-main-menu` is open does not dismiss the menu (so clicking Continue overwrites the dropped song with `lastSongPath`), and `unloadCurrentSongToEmptyState` leaves stale HUD controls active.
- **#219** | Problem | [Medium] | startup | `BrowserWindow` runs `nodeIntegration: true` without `will-navigate` or `setWindowOpenHandler` guards, `shell.openPath` on sidecar `sheetMusicPath` lacks an extension allowlist, and `spawn('explorer.exe')` lacks an error listener.
- **#220** | Problem | [Medium] | startup | `.gitignore` only ignores 6 flat Phase 8 patterns in `Imports/`, exposing `.bundle.json`, `.lrc`, `.musicxml`/`.mxl`, `.txt`, `.ogg`/`.flac`, `Imports/Sheets/`, and `Imports/*_stems/` to `git status`.
- **#221** | Problem | [Medium] | highway | Negated `!drillTarget.hit` in `modules/highway-renderer.js` colors unhit RH and LH Arcane Drills target keys Emerald Green instead of RH Gold / LH Blue and leaves timed-out partial chord hits highlighted.
- **#222** | Problem | [Medium] | Grimoire | Grimoire 30-second Recording Preview applies `currentSong.loudnessGainDb` from the stage song instead of the previewed Grimoire entry's own `loudnessGainDb`.
- **#223** | Problem | [Medium] | audio | Audio Sync **Audition 0:00**, **Mark Beat 1**, and **Auto-Align** buttons appear enabled on stem-only bundles (`hasStems && !backingAudioPath`) but silently return early without falling back to a stem file.
- **#224** | Problem | [Medium] | karaoke | `httpGetJson` in `lyrics-fetcher.js` calls `req.destroy()` with no error when a response exceeds 2 MB, leaving an unsettled Promise that permanently locks **Fetch Lyrics** in `Fetching…`.
- **#225** | Problem | [Medium] | audio | `sendNoteOff` in `midi-output.js` transmits hardware `Note Off` (`0x80`) even when `entry.count > 0` for overlapping same-pitch notes, cutting off held or sustained voices early on digital pianos.
- **#226** | Problem | [Medium] | notation | `musicxml-converter.js` throws `RangeError` on out-of-range numeric XML entities, ignores `<attributes><transpose>` for transposing instruments, and inflates all `.mxl` ZIP entries without a cumulative archive cap or case-insensitive `rootfile` fallback.
- **#227** | Problem | [Medium] | startup | Committed `vendor/Tone.js` and `vendor/Midi.js` (383 KB) duplicate `node_modules` packages, clobber `module.exports` via UMD in Electron so `window.Tone` is `undefined` in `enterTavernFromSplash`, and load `@tonejs/midi` twice.
- **#228** | Problem | [Medium] | Python ML | `npm test` has zero automated test coverage for `python_ml/transcribe_quest.py`, `python_ml/omr_import.py`, `d20-roller.js`, and `main.js` IPC handlers.

### Low (11)
- **#229** | Problem | [Low] | Python ML | `measure_audio_loudness_lufs` omits UTF-8 subprocess decoding on Windows, uses a greedy JSON regex across FFmpeg `stderr`, and is skipped on `--audio-only` Song Bundle downloads.
- **#230** | Problem | [Low] | audio | Positive `loudnessGainDb` boosts (`+1` to `+6 dB`) saturate against the `HTMLAudioElement.volume <= 1.0` ceiling whenever Master Volume is raised above `+0.4 dB`.
- **#231** | Problem | [Low] | karaoke | `formatTapSyncTimestamp` clamps `59.996s` to `[00:59.99]` instead of rolling over to `[01:00.00]`, and `parseEditableLyricLines` misparses 1-digit LRC tenths (`[00:12.5]` -> `12.05s` instead of `12.50s`).
- **#232** | Problem | [Low] | karaoke | Lyric Timing Sync (`lyricsOffsetSec`) updates its UI badge on `.txt` vocal charts without shifting `txtVocalChart` note/phrase timestamps, and `txt-vocal-chart.js` spreads note arrays into `Math.min`/`Math.max`.
- **#233** | Problem | [Low] | karaoke | `applyLrcOrLinesToNotes` in `spell-singing.js` mixes array subscript `idx` with `note.index` inside `assignedNoteIndices`, breaking deduplication if `note.index` is unset or non-contiguous.
- **#234** | Problem | [Low] | highway | Bass Highway `< 45ms` simultaneous cluster deduplication in `midi-hygiene.js` checks `track2Raw.length > 0` instead of total emitted bass notes, letting initial high-folded bass chords pass unfiltered.
- **#235** | Problem | [Low] | highway | Post-song `#modal-timing-spread-pill` displays contradictory `Perfect` counts side-by-side by mixing `<= 45ms` (`rhythmPerfect`) with `<= 35ms` (`onTimeCount`).
- **#236** | Problem | [Low] | highway | `extractTimelineSectionMarkers` labels fallback bars off-by-one (`Bar ${i + 1}` instead of `m.number`) on scores with a pickup bar, and Metronome Count-In / Click ignore `timeSigDenominator` in `6/8` or `2/2` meters.
- **#237** | Problem | [Low] | notation | Non-global `<sound tempo>` replacement in `applyOmrOverridesToMusicXml` leaves Part 2's tempo unchanged (overwriting the user's OMR BPM edit), and `analyzeOmrConfidence` returns `flaggedCount: measures.length` with an empty `flaggedMeasures` list on 0-note scores.
- **#238** | Problem | [Low] | startup | `styles.css` references undefined custom property `var(--text-main)` on `.omr-flagged-header` and undefined `@keyframes modalFadeIn` on `.grimoire-spellbook-overlay`.
- **#239** | Problem | [Low] | startup | `package-lock.json` is stuck at `1.3.1`, `progress.md` stops at `v1.6.0` (listing shipped `#162`–`#164` as open), `transcribe_quest.py`/`save-backup.js` hardcode stale versions, and `start.bat` lacks `setlocal` and error guards.

---

## Nice-to-haves (12 issues: `#240`–`#251`)

### High (0)
- None.

### Medium (8)
- **#240** | Nice-to-have | [Medium] | startup | Eliminate 60+ implicit `<script>` global references across the 4 `#184` extracted modules and remove 3 broken callback wrappers plus 15+ unused bindings/exports across `renderer.js`, `modules/*`, and `instrument-input.js`.
- **#241** | Nice-to-have | [Medium] | highway | Batch per-line grid `stroke()` calls, eliminate per-frame gradient/string/`Map` allocations in `modules/highway-renderer.js` and `modules/arcane-drills-ui.js`, and replace the fixed `curTime - 8.0` lookbehind with per-track `maxNoteDuration`.
- **#242** | Nice-to-have | [Medium] | karaoke | Replace remaining per-note `ctx.shadowBlur = 10` on Radiant/Golden vocal notes and per-frame `CanvasGradient` allocations in `spell-singing.js`, and binary-search visible vocal notes.
- **#243** | Nice-to-have | [Medium] | audio | Debounce synchronous `saveBundleRecord` disk I/O during continuous `<input type="range">` Vocal Mix drags and write `grimoire_bundles.json` atomically via temp-file rename.
- **#244** | Nice-to-have | [Medium] | karaoke | Record timestamp-array undo snapshots for `nudgeLine` and `reanchorFromLine` in `lyrics-sync-editor.js` so accidental batch re-anchors can be undone.
- **#245** | Nice-to-have | [Medium] | startup | Defer `require('electron')` in `tests/run-tests.js` until after pure Node unit suites run, and strengthen shallow assertions on `invalidateMeasure` and `createKaraokePitchShiftBus`.
- **#246** | Nice-to-have | [Medium] | notation | Clean up dead pre-v1.2 CSS selectors and unreferenced HTML class typos, wire `.is-auditioning`/`.is-armed` button feedback, cache VexFlow `KeyManager` instances, and treat `<key>`-less MusicXML scores as explicit C Major.
- **#247** | Nice-to-have | [Medium] | Python ML | Update `python_ml/README.md`, `README.md`, `context.md`, and `Gemini.md` to reflect `v1.13.0` CLI flags, `requirements-pro.txt`, module/test/key counts, and the *Grand Skald* Level 40 title.

### Low (4)
- **#248** | Nice-to-have | [Low] | Quest Board | Cap `#quest-log-output` line history with `requestAnimationFrame` auto-scroll, guard first-run How-to-Play modal focus restore when splash hides, and exclude `+25 Spell Chain Boost` runs from Hall of Legends.
- **#249** | Nice-to-have | [Low] | Grimoire | Pause active playback before opening `#import-save-confirm-modal`, cancel the 240ms Grimoire page-flip timer on modal close, and dispose idle `Tone.PitchShift` LFOs when returning to `0 st`.
- **#250** | Nice-to-have | [Low] | Grimoire | Update `#global-drop-overlay` copy in `index.html` to mention supported `.txt` vocal charts, `.pdf` scores, and OMR sheet images.
- **#251** | Nice-to-have | [Low] | Grimoire | Remove the unreachable `if (reducedMotion)` branch, dispose `rimLight` in `dispose()`, and clamp fallback canvas `max-width` in `d20-roller.js`.

---

## Duplicates Against Open Issues

Checked all open issues before filing. Note: `#158`–`#164` mentioned in the handoff prompt were already implemented and closed on `main` across releases `v1.6.0`–`v1.8.0` (verified via GitHub issue state and `CHANGELOG.md` through `v1.13.0`), leaving **`#23` (`[Backlog] Mobile iOS Port (iPad Mini)`)** as the sole open issue prior to this sweep:

- **Duplicate of `#23` (not re-filed):** Lack of touch-key / pointer-touch piano input and Safari Web Audio / browser-storage adapters (`main.js`, `renderer.js`, `styles.css` desktop `minWidth: 1024` assumptions) — already tracked end-to-end under `#23`.

---

## Checked and Found Clean

- **Wait Mode & 100ms Chord Roll Forgiveness (`renderer.js`):** Onset-only strike gating (never re-locking sustained notes), fresh strike consumption, duplicate-key ignore, and harmony accompaniment release on unlock.
- **Arcade & Rhythm Mode Note Matching (`renderer.js`, `modules/highway-renderer.js`):** Early-strike lookahead past missed notes, atomic chord expiration, binary-search note cursors (`findFirstNoteIndexAtOrAfter`), and bounded 2,000-sample timing-error ring buffer.
- **Rehearsal Loop & Encore Drill (`renderer.js`, `modules/performance-modal.js`):** A/B swap normalization, minimum 0.5s loop span, 0.8s pre-roll seek, tempo auto-ramp stepping, and weak-bar drill progression.
- **VexFlow 5 Grand-Staff Notation Engine (`notation-engine.js`):** All 30 major/minor VexFlow key signatures and enharmonic aliases, dotted note/rest tick math in VexFlow 5, `Voice.Mode.SOFT` safety guards, pre-baked parchment background, 120-tile offscreen LRU cache, `requestIdleCallback` pre-warmer cancellation, and shadowBlur-free two-pass playhead stroke.
- **MusicXML Core Timing & Repeat Unrolling (`musicxml-converter.js`):** `<score-timewise>` conversion, UTF-8/UTF-16 BOM decoding, multi-voice `<backup>`/`<forward>` cursor math, cross-bar chord `<tie>` merging, `MAX_UNROLLED = 2000` repeat/volta cap, and `O(log T)` `ticksToSeconds` binary search.
- **Save Backup Archive Completeness (`save-backup.js`):** Verified all 22 `localStorage` keys and all 4 JSON save stores across the entire repository are included, with atomic `.tmp` + `renameSync` writes, strict string validation, stale-key cleanup, and 10-backup `save_backups/` pruning.
- **Vocal Harmony Mid/Side DSP & Loudness Mute Invariants (`vocal-harmony-dsp.js`, `loudness-normalizer.js`):** Exact Mid/Side stereo reconstruction, legacy mono 2-channel speakers upmix, single `MediaElementAudioSourceNode` reuse with `karaokePitchShiftBus`, `-1.0 dBTP` true-peak ceiling, and strict `0` mute invariant.
- **Vocal Pitch Scoring & Instrument Input DSP (`spell-singing.js`, `instrument-input.js`):** Octave-agnostic `[-6, +6)` wraparound math, backward-scrub pitch-trail pruning, Bezier glide bridge combo preservation, Rap RMS voice-activity scoring, scratch-buffer YIN pitch detection (zero per-frame `Float32Array` allocations), and GM Tom `48`/`50` drum-lane routing.
- **MIDI Hygiene & Song Bundle Resolution (`midi-hygiene.js`, `song-bundle.js`):** Non-destructive note cloning, `O(N)` sliding-window full-song arrangement, single-pass `fs.readdirSync` asset/stem discovery, `BUILTIN_DEMO` filesystem isolation, and `audioUnlinked`/`sheetUnlinked` suppression flags.
- **Python SMF Writer, Transkun V2 & OMR PDF Cleanup (`python_ml/transcribe_quest.py`, `python_ml/omr_import.py`):** Pure-Python Standard MIDI File VLQ/tick ordering, vectorized WAV writer, Transkun V2 CC 64 pedal extension, division-by-zero guards across CREPE/CQT/DSP helpers, and nested `finally:` handle closing on `pypdfium2` documents/pages/bitmaps.
- **RPG State Machines, HTML IDs & Asset Integrity (`guild-tutorial.js`, `bard-achievements.js`, `hall-of-legends.js`, `tavern-setlists.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PERSONAS.md`):** Pure state reducers, crowd warning/recovery/boo-off transitions, local-noon streak calendar math, deterministic daily bounties, zero duplicate HTML `id`s across all 626 IDs, valid ARIA target references, all `<img>` and font `url()` assets present on disk, and accurate `CHANGELOG.md` / `PERSONAS.md`.
