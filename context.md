# College of Keys — Context

## Architecture (v1.14.0)
- Platform: Electron (`v45.3.4`, Node.js + Chromium)
- UI: Vanilla JS (ES6+) modularized across `renderer.js` and `modules/` (`audio-engine.js`, `spellbook-ui.js`, `highway-renderer.js`, `performance-modal.js`, `arcane-drills-ui.js`), HTML5 Canvas (60 FPS), VexFlow 5 + Bravura sheet music (`notation-engine.js`), Three.js + `cannon-es` 3D d20 (`d20-roller.js`), CSS3 (Tavern Dark Mode)
- Audio & MIDI: `tone` and `@tonejs/midi` loaded directly from `node_modules/` (no duplicate `vendor/` copies); persistent `Tone.PolySynth` / `Tone.Sampler` voice pool + `Tone.Transport`, Web MIDI Input & Output (`midi-output.js`), external instrument input (`instrument-input.js`), 6-stem AI play-along mixer, Stereo Mid/Side + UVR vocal harmony DSP (`vocal-harmony-dsp.js`), `±6 st` Karaoke pitch shift (`karaoke-pitch-shift.js`), and `-14 LUFS` loudness normalization (`loudness-normalizer.js`)
- Song Formats & Storage: `.mid`, MusicXML (`.musicxml`/`.xml`/`.mxl` via `musicxml-converter.js`), community `.txt` syllable-timed vocal charts (`txt-vocal-chart.js`), `.lrc` synced lyrics (`lyrics-fetcher.js`, `lyrics-sync-editor.js`), atomic `<Base>.bundle.json` sidecars (`song-bundle.js`), and 1-click Save Backup (`save-backup.js`: 4 JSON stores + 22 `localStorage` keys)
- Python ML Pipelines: Standalone CLIs (`python_ml/transcribe_quest.py` for `yt-dlp` + `basic-pitch`/`Transkun V2`/`Demucs`+`CREPE`/Mel-Band RoFormer/De-Reverb/`stable-ts`/`faster-whisper`, and `python_ml/omr_import.py` for `homr` + `pypdfium2` sheet-music OMR) outputting to `/Imports`
- Tests: Automated Node unit + Python `unittest` + isolated headless Electron DOM regression suite (`npm test`, or fast `node tests/run-tests.js --unit-only`)

## Core State Machine
- Stage Views: `Highway` | `Split` (Grand-Staff Sheet Music + Highway) | `Score` | `Karaoke` (Spell-Singing) + `Arcane Drills` Warmup Dojo
- Modes: Wait Mode (pauses at strike line with 100ms chord roll forgiveness) vs. Arcade/Rhythm Mode (with tier-scaled Tavern Crowd Meter & optional Boo-Off)
- Play-Along Routing:
  - Unified 1-Click Practice Mode Selector (`#practice-mode-select`: Both Hands, Right Hand + Auto Left, Right Hand Solo, Left Hand + Auto Right, Left Hand Solo, Listen Only)
  - Backing Band Toggle (`Solo Piano` vs. `Full Band / Song Play-Along`) + 6-Stem AI Play-Along Mixer
- Difficulty: Notes Per Second (NPS) -> 10 D&D Spellbook Tiers (Cantrip to 9th-Level Spell)
- Progression: Spell Chain combo, Bardic Inspiration meter & Combo Shield, 3D d20 Performance Check, Hall of Legends, Bard Colleges, 4-Act Story Campaign, Setlists, Achievements, and separate Piano (`Lvl 40 Grand Skald`) & Vocal XP pools

## Directives
- Follow Micro-Targeted Operations: edit only requested files.
- Consult and update `Gemini.md`, `progress.md`, `context.md`, `README.md`, and `CHANGELOG.md` at every release.
- Run `npm test` (and `py_compile` for Python changes) before merging or releasing.

## Persona Mapping, Prioritization & Roadmap Engine
Persona mapping ([`PERSONAS.md`](./PERSONAS.md)) is the foundational product, prioritization, and roadmapping engine for College of Keys. Every decision, next phase, GitHub issue, and bug triage must be justified through this lens:

1. **How the Roadmap is Prioritized**:
   - The roadmap is not built on arbitrary ideas or technical whim; it is built on user personas.
   - Enhancements and next build phases are chosen and ordered by which core personas they unblock or elevate.
   - **Persona Convergence**: Backlog items that simultaneously serve multiple main personas (e.g., `#52 Main Menu / Tavern` or `#66 Practice Streak Calendar` serving both *The Returning Adult* and *The Gamer Bard*) receive the highest sprint priority.
   - Any proposed enhancement or phase that serves zero personas is immediately challenged and eliminated.

2. **How Issues Are Logged and Triaged in GitHub**:
   - Consult [`PERSONAS.md`](./PERSONAS.md) as the primary source of truth for all issue authoring.
   - **Type Classification**:
     - Defects, timing/audio glitches, visual hitches, or regressions MUST be labeled `bug`.
     - New features, modes, UI expansions, or backlog roadmap items MUST be labeled `enhancement`.
   - **Mandatory Persona Tagging**: Every GitHub issue MUST carry at least one persona label:
     - `persona: returning-adult` (Main — busy adult beginner, song ladder, short sessions, Duolingo-style daily habit)
     - `persona: gamer-bard` (Main — RPG progression, level titles, quests, d20 performance check, tavern world)
     - `persona: rock-band` (Main — rhythm game feel, timing fairness, 100ms chord roll, scoring, audio quality)
     - `persona: casual-player` (Close second — shortest path from song/YouTube to play, zero friction)
     - `persona: young-learner` (Tentative — musical teens, clear difficulty steps, clean visuals)
     - `persona: conservatory-purist` (Anti-persona — strict pedagogy without gamification; defines what **never** to build)
   - **Priority Hierarchy**: Main personas outrank the close second; the close second outranks the tentative persona. Features must never break a shared rule (e.g., song choice, bard skin, chosen difficulty).

3. **How Bugs Are Evaluated**:
   - Bugs are prioritized by how severely they break a core persona promise:
     - Timing/audio latency/chord registration bugs break *The Rock Band Player* (game feel).
     - UI friction, menu clutter, or crash bugs break *The Casual Player* and *The Returning Adult* (short session limits).
     - Lost XP, combo glitches, or missing bard feedback break *The Gamer Bard* (character progression).

## Bug Fix Execution Protocol
Always follow this strict micro-targeted execution standard when resolving bugs:
1. Work bugs **ONE at a time**.
2. **Scan**: Read the issue description for the target issue and locate the specific files in the workspace related to the failure.
3. **Isolate**: Do NOT read or modify files outside the direct execution path of the bug.
4. **Fix**: Apply the exact, minimal code change required to resolve the issue. Do NOT refactor surrounding code, change architecture, or optimize unrelated functions.
5. **Output**: Always provide a one-sentence explanation of the root cause, followed by the exact code blocks needed to patch it.
6. Commit with `(Fixes #X)` and verify the issue is closed on GitHub.


