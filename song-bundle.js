/**
 * College of Keys — Song Bundle Store, Sync Math & Audio Onset Calibrator (Issue #76)
 *
 * Pure CJS helper module shared between renderer.js and unit tests:
 * - Binds clean playable notes (.mid/.musicxml) with optional sheet music ref, stereo backing audio,
 *   Spotify bookmark URL, and per-song calibration (`audioOffsetSec`, `audioTempoRatio`, `midiCleanupEnabled`).
 * - Computes drift-aware audio time mapping and estimates first acoustic onset for Auto-Align.
 */

const fs = require('fs');
const path = require('path');
const {
  normalizeVocalMix,
  clampLyricsOffsetSec
} = require('./vocal-harmony-dsp');

const BUNDLE_STORE_FILENAME = 'grimoire_bundles.json';
const BACKING_AUDIO_EXTS = ['.wav', '.mp3', '.ogg', '.m4a', '.flac'];
const SHEET_REF_EXTS = ['.musicxml', '.mxl', '.xml', '.pdf'];
// Extensions a bundle's sheetMusicPath may point at; anything else (.bat/.exe/...) is never opened via the OS shell (#219).
const SAFE_SHEET_OPEN_EXTS = [...SHEET_REF_EXTS, '.png', '.jpg', '.jpeg', '.webp'];

function isSafeSheetReferencePath(filePath) {
  if (!filePath || typeof filePath !== 'string') return false;
  return SAFE_SHEET_OPEN_EXTS.includes(path.extname(filePath).toLowerCase());
}
const STEM_NAMES = ['piano', 'drums', 'bass', 'vocals', 'guitar', 'other'];
const OPTIONAL_VOCAL_SUBSTEMS = ['vocals_lead', 'vocals_backing'];

const MIN_OFFSET_SEC = -30.0;
const MAX_OFFSET_SEC = 30.0;
const MIN_TEMPO_RATIO = 0.85;
const MAX_TEMPO_RATIO = 1.15;
const MIN_TRANSPOSE_SEMITONES = -12;
const MAX_TRANSPOSE_SEMITONES = 12;

function createDefaultStemMix() {
  return {
    piano: { muted: true, solo: false },
    drums: { muted: false, solo: false },
    bass: { muted: false, solo: false },
    vocals: { muted: false, solo: false },
    guitar: { muted: false, solo: false },
    other: { muted: false, solo: false }
  };
}

function normalizeStemMix(rawMix) {
  const defaults = createDefaultStemMix();
  if (!rawMix || typeof rawMix !== 'object') return defaults;
  const out = {};
  for (const stem of STEM_NAMES) {
    const item = rawMix[stem];
    if (item && typeof item === 'object') {
      out[stem] = {
        muted: typeof item.muted === 'boolean' ? item.muted : defaults[stem].muted,
        solo: Boolean(item.solo)
      };
    } else {
      out[stem] = { ...defaults[stem] };
    }
  }
  return out;
}

function isStemAudibleInMix(stemName, stemMix = null, backingBandEnabled = true) {
  if (!backingBandEnabled) return false;
  const mix = normalizeStemMix(stemMix);
  const target = mix[stemName];
  if (!target) return false;
  const anySolo = STEM_NAMES.some((s) => Boolean(mix[s]?.solo));
  if (anySolo) {
    return Boolean(target.solo);
  }
  return !target.muted;
}

function clampTransposeSemitones(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(MIN_TRANSPOSE_SEMITONES, Math.min(MAX_TRANSPOSE_SEMITONES, Math.round(num)));
}

function clampAudioOffsetSec(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const clamped = Math.max(MIN_OFFSET_SEC, Math.min(MAX_OFFSET_SEC, num));
  return Math.round(clamped * 1000) / 1000;
}

function clampAudioTempoRatio(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 1.0;
  const clamped = Math.max(MIN_TEMPO_RATIO, Math.min(MAX_TEMPO_RATIO, num));
  return Math.round(clamped * 10000) / 10000;
}

function normalizeComparablePath(filePath) {
  if (!filePath || typeof filePath !== 'string' || filePath === 'BUILTIN_DEMO') return null;
  try {
    const resolved = path.resolve(filePath);
    return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
  } catch {
    return null;
  }
}

function isSameFilePath(pathA, pathB) {
  const normA = normalizeComparablePath(pathA);
  const normB = normalizeComparablePath(pathB);
  return Boolean(normA && normB && normA === normB);
}

function toPortablePath(targetPath, baseDir) {
  if (!targetPath || typeof targetPath !== 'string' || targetPath === 'BUILTIN_DEMO') return null;
  try {
    const resolvedTarget = path.resolve(targetPath);
    if (baseDir) {
      const resolvedBase = path.resolve(baseDir);
      const rel = path.relative(resolvedBase, resolvedTarget);
      if (rel && rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel)) {
        return rel.split(path.sep).join('/');
      }
    }
    return resolvedTarget;
  } catch {
    return targetPath;
  }
}

function fromPortablePath(storedPath, baseDir) {
  if (!storedPath || typeof storedPath !== 'string' || storedPath === 'BUILTIN_DEMO') return null;
  try {
    if (path.isAbsolute(storedPath)) {
      return path.resolve(storedPath);
    }
    if (baseDir) {
      return path.resolve(baseDir, storedPath);
    }
    return path.resolve(storedPath);
  } catch {
    return storedPath;
  }
}

function getSidecarBundlePath(notesFilePath) {
  if (!notesFilePath || typeof notesFilePath !== 'string' || notesFilePath === 'BUILTIN_DEMO') return null;
  const baseNoExt = notesFilePath.replace(/\.(mid|midi|musicxml|xml|mxl)$/i, '');
  if (!baseNoExt || baseNoExt === notesFilePath) {
    return `${notesFilePath}.bundle.json`;
  }
  return `${baseNoExt}.bundle.json`;
}

function readJsonFileSafe(filePath, fallback) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadBundlesStore(storePath) {
  const data = readJsonFileSafe(storePath, null);
  if (data && data.bundles && typeof data.bundles === 'object' && !Array.isArray(data.bundles)) {
    return { version: 1, bundles: data.bundles };
  }
  return { version: 1, bundles: {} };
}

function saveBundlesStore(storePath, store) {
  if (!storePath) return false;
  try {
    const payload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      bundles: store?.bundles && typeof store.bundles === 'object' ? store.bundles : {}
    };
    const tmpPath = `${storePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmpPath, storePath);
    return true;
  } catch {
    return false;
  }
}

function sanitizeExternalHttpUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\/\S+$/i.test(trimmed)) return trimmed;
  return null;
}

function findSiblingAsset(notesFilePath, exts, excludeSelf = false) {
  if (!notesFilePath || notesFilePath === 'BUILTIN_DEMO') return null;
  try {
    const dir = path.dirname(notesFilePath);
    const resolvedSelf = path.resolve(notesFilePath);
    const base = path.basename(notesFilePath).replace(/\.(mid|midi|musicxml|xml|mxl)$/i, '');
    const baseLower = base.toLowerCase();
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const fileMap = new Map();
    for (const ent of entries) {
      if (ent.isFile() || ent.isSymbolicLink()) {
        fileMap.set(ent.name.toLowerCase(), ent.name);
      }
    }
    for (const ext of exts) {
      const targetLower = `${baseLower}${ext.toLowerCase()}`;
      const actualName = fileMap.get(targetLower);
      if (actualName) {
        const candidate = path.join(dir, actualName);
        if (excludeSelf && isSameFilePath(candidate, resolvedSelf)) continue;
        return candidate;
      }
    }
  } catch {
    // Ignore sibling filesystem check error
  }
  return null;
}

function findSiblingStemsMap(notesFilePath) {
  if (!notesFilePath || notesFilePath === 'BUILTIN_DEMO') return null;
  try {
    const dir = path.dirname(notesFilePath);
    const base = path.basename(notesFilePath).replace(/\.(mid|midi|musicxml|xml|mxl)$/i, '');
    const stemsDirCandidates = [
      path.join(dir, `${base}_stems`),
      path.join(dir, 'stems', base)
    ];
    for (const stemsDir of stemsDirCandidates) {
      let entries;
      try {
        entries = fs.readdirSync(stemsDir, { withFileTypes: true });
      } catch {
        continue;
      }
      const fileMap = new Map();
      for (const ent of entries) {
        if (ent.isFile() || ent.isSymbolicLink()) {
          fileMap.set(ent.name.toLowerCase(), ent.name);
        }
      }
      const found = {};
      for (const stem of [...STEM_NAMES, ...OPTIONAL_VOCAL_SUBSTEMS]) {
        for (const ext of BACKING_AUDIO_EXTS) {
          const actualName = fileMap.get(`${stem}${ext.toLowerCase()}`);
          if (actualName) {
            found[stem] = path.join(stemsDir, actualName);
            break;
          }
        }
      }
      if (Object.keys(found).length > 0) {
        return found;
      }
    }
  } catch {
    // Ignore sibling stems check error
  }
  return null;
}

/**
 * Resolve bundle metadata and asset paths for any Grimoire song.
 * Priority: grimoire_bundles.json (by notesPath or songId) > <Base>.bundle.json sidecar > sibling file matching.
 */
function resolveBundleForSong({
  filePath = null,
  fileName = null,
  songId = null,
  title = null,
  store = null,
  projectRoot = null
} = {}) {
  const baseDir = projectRoot || process.cwd();
  const entries = store?.bundles ? Object.values(store.bundles) : [];
  const normFile = normalizeComparablePath(filePath);

  const isDemoFile = filePath === 'BUILTIN_DEMO';
  let matchedRecord = null;
  if (isDemoFile) {
    matchedRecord = entries.find((rec) => rec && rec.notesPath === 'BUILTIN_DEMO') || null;
  } else if (normFile) {
    matchedRecord = entries.find((rec) => {
      if (!rec || rec.notesPath === 'BUILTIN_DEMO') return false;
      const recResolved = fromPortablePath(rec.notesPath, baseDir);
      return isSameFilePath(recResolved, filePath);
    }) || null;
  }

  const sidecarPath = isDemoFile ? null : getSidecarBundlePath(filePath);
  let sidecarRecord = null;
  if (sidecarPath && fs.existsSync(sidecarPath)) {
    const sidecarData = readJsonFileSafe(sidecarPath, null);
    if (sidecarData && typeof sidecarData === 'object') {
      sidecarRecord = sidecarData;
    }
  }

  if (!isDemoFile && !matchedRecord && songId && songId !== 'builtin::demo') {
    matchedRecord = entries.find((rec) => {
      if (!rec || !rec.songId || rec.songId !== songId || rec.notesPath === 'BUILTIN_DEMO') return false;
      const recNotes = rec.notesPath ? fromPortablePath(rec.notesPath, baseDir) : null;
      // Only fall back to songId when re-linking a missing/moved file or an unbacked record, never stealing another existing file's bundle
      return !recNotes || !fs.existsSync(recNotes);
    }) || null;
  }
  if (!isDemoFile && !matchedRecord && filePath && fileName) {
    const lowerName = String(fileName).toLowerCase();
    const byName = entries.filter((rec) => {
      if (!rec || !rec.fileName || String(rec.fileName).toLowerCase() !== lowerName || rec.notesPath === 'BUILTIN_DEMO') return false;
      if (rec.songId && songId && songId !== 'builtin::demo' && rec.songId !== songId) return false;
      const recNotes = rec.notesPath ? fromPortablePath(rec.notesPath, baseDir) : null;
      return !recNotes || !fs.existsSync(recNotes);
    });
    if (byName.length === 1) {
      matchedRecord = byName[0];
    }
  }

  // Merge record (compare updatedAt when both store and sidecar exist; sidecar fills any missing fields)
  const matchedTs = matchedRecord?.updatedAt ? Date.parse(matchedRecord.updatedAt) : NaN;
  const sidecarTs = sidecarRecord?.updatedAt ? Date.parse(sidecarRecord.updatedAt) : NaN;
  const sidecarIsNewer = Boolean(
    matchedRecord &&
    sidecarRecord &&
    Number.isFinite(sidecarTs) &&
    (!Number.isFinite(matchedTs) || sidecarTs > matchedTs)
  );
  const record = sidecarIsNewer ? sidecarRecord : (matchedRecord || sidecarRecord || null);
  const fallbackRecord = matchedRecord && sidecarRecord ? (sidecarIsNewer ? matchedRecord : sidecarRecord) : null;

  const pickExistingPath = (rawPath, pathBaseDir) => {
    if (!rawPath) return null;
    const candidate = fromPortablePath(rawPath, pathBaseDir);
    try {
      if (candidate && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    } catch {
      // Ignore broken candidate
    }
    return null;
  };

  const sidecarDir = sidecarPath ? path.dirname(sidecarPath) : baseDir;
  const audioUnlinked = Boolean(record?.audioUnlinked ?? fallbackRecord?.audioUnlinked);
  const sheetUnlinked = Boolean(record?.sheetUnlinked ?? fallbackRecord?.sheetUnlinked);

  const orderedSources = sidecarIsNewer
    ? [
        { rec: sidecarRecord, dir: sidecarDir },
        { rec: matchedRecord, dir: baseDir }
      ]
    : [
        { rec: matchedRecord, dir: baseDir },
        { rec: sidecarRecord, dir: sidecarDir }
      ];

  let backingAudioPath = null;
  if (!audioUnlinked) {
    for (const src of orderedSources) {
      backingAudioPath = pickExistingPath(src.rec?.backingAudioPath, src.dir);
      if (backingAudioPath) break;
    }
    if (!backingAudioPath && filePath && !isDemoFile) {
      backingAudioPath = findSiblingAsset(filePath, BACKING_AUDIO_EXTS, false);
    }
  }

  let stems = null;
  if (!audioUnlinked) {
    const resolvedStems = {};
    for (const stemName of [...STEM_NAMES, ...OPTIONAL_VOCAL_SUBSTEMS]) {
      for (const src of orderedSources) {
        const rawStemPath = src.rec?.stems?.[stemName];
        const existingStemPath = pickExistingPath(rawStemPath, src.dir);
        if (existingStemPath) {
          resolvedStems[stemName] = existingStemPath;
          break;
        }
      }
    }
    if (Object.keys(resolvedStems).length === 0 && filePath && !isDemoFile) {
      const siblingStems = findSiblingStemsMap(filePath);
      if (siblingStems) {
        Object.assign(resolvedStems, siblingStems);
      }
    }
    if (Object.keys(resolvedStems).length > 0) {
      stems = resolvedStems;
    }
  }

  const stemMix = normalizeStemMix(record?.stemMix ?? fallbackRecord?.stemMix ?? null);

  let sheetMusicPath = null;
  if (!sheetUnlinked) {
    for (const src of orderedSources) {
      sheetMusicPath = pickExistingPath(src.rec?.sheetMusicPath, src.dir);
      if (sheetMusicPath && !isSafeSheetReferencePath(sheetMusicPath)) sheetMusicPath = null;
      if (sheetMusicPath) break;
    }
    if (!sheetMusicPath && filePath && !isDemoFile) {
      // Exclude primary MusicXML itself unless user explicitly attached PDF/sibling sheet,
      // OR recognize sibling .pdf / .musicxml / .mxl attached alongside a .mid
      sheetMusicPath = findSiblingAsset(filePath, SHEET_REF_EXTS, true);
    }
  }

  const audioOffsetSec = clampAudioOffsetSec(
    record?.audioOffsetSec ?? fallbackRecord?.audioOffsetSec ?? 0
  );
  const audioTempoRatio = clampAudioTempoRatio(
    record?.audioTempoRatio ?? fallbackRecord?.audioTempoRatio ?? 1.0
  );
  const hasOwn = (obj, prop) => Boolean(obj && Object.prototype.hasOwnProperty.call(obj, prop));
  const midiCleanupRaw = hasOwn(record, 'midiCleanupEnabled')
    ? record.midiCleanupEnabled
    : fallbackRecord?.midiCleanupEnabled;
  const midiCleanupEnabled = typeof midiCleanupRaw === 'boolean' ? midiCleanupRaw : null;
  const transposeSemitones = clampTransposeSemitones(
    record?.transposeSemitones ?? fallbackRecord?.transposeSemitones ?? 0
  );
  const vocalMix = normalizeVocalMix(record?.vocalMix ?? fallbackRecord?.vocalMix);
  const lyricsOffsetSec = clampLyricsOffsetSec(
    record?.lyricsOffsetSec ?? fallbackRecord?.lyricsOffsetSec ?? 0
  );
  const karaokeKeyShiftSemitones = Math.max(
    -6,
    Math.min(6, Math.round(Number(record?.karaokeKeyShiftSemitones ?? fallbackRecord?.karaokeKeyShiftSemitones ?? 0) || 0))
  );
  const rawLoudnessDb = Number(record?.loudnessGainDb ?? fallbackRecord?.loudnessGainDb ?? 0);
  const loudnessGainDb = Number.isFinite(rawLoudnessDb)
    ? Math.round(Math.max(-12, Math.min(6, rawLoudnessDb)) * 10) / 10
    : 0;

  const youtubeUrlRaw = hasOwn(record, 'youtubeUrl') ? record.youtubeUrl : fallbackRecord?.youtubeUrl;
  const spotifyUrlRaw = hasOwn(record, 'spotifyUrl') ? record.spotifyUrl : fallbackRecord?.spotifyUrl;
  const youtubeUrl = sanitizeExternalHttpUrl(youtubeUrlRaw);
  const spotifyUrl = sanitizeExternalHttpUrl(spotifyUrlRaw);

  const resolvedNotesPath = filePath ||
    pickExistingPath(record?.notesPath, sidecarIsNewer ? sidecarDir : baseDir) ||
    pickExistingPath(fallbackRecord?.notesPath, sidecarIsNewer ? baseDir : sidecarDir);

  return {
    id: record?.id || songId || fileName || title || null,
    title: record?.title || fallbackRecord?.title || title || null,
    notesPath: resolvedNotesPath,
    sheetMusicPath: sheetMusicPath || null,
    backingAudioPath: backingAudioPath || null,
    stems: stems || null,
    stemMix,
    audioUnlinked,
    sheetUnlinked,
    youtubeUrl: youtubeUrl || null,
    spotifyUrl: spotifyUrl || null,
    audioOffsetSec,
    audioTempoRatio,
    midiCleanupEnabled,
    transposeSemitones,
    vocalMix,
    lyricsOffsetSec,
    karaokeKeyShiftSemitones,
    loudnessGainDb,
    sidecarPath: sidecarPath && fs.existsSync(sidecarPath) ? sidecarPath : null,
    hasCustomBundle: Boolean(
      sheetMusicPath ||
      backingAudioPath ||
      stems ||
      audioUnlinked ||
      sheetUnlinked ||
      youtubeUrl ||
      spotifyUrl ||
      Math.abs(audioOffsetSec) > 0.0001 ||
      Math.abs(audioTempoRatio - 1.0) > 0.0001 ||
      typeof midiCleanupEnabled === 'boolean' ||
      transposeSemitones !== 0 ||
      Math.abs(lyricsOffsetSec) > 0.001 ||
      karaokeKeyShiftSemitones !== 0 ||
      Math.abs(loudnessGainDb) > 0.05
    )
  };
}

/**
 * Combine the grimoire_bundles.json entry with any on-disk <Base>.bundle.json sidecar so partial saves
 * never wipe fields (stems, vocalMix, loudnessGainDb...) that only the sidecar holds (#197).
 * The record with the newer updatedAt wins per-field; fields missing from it fall back to the older one.
 * Sidecar paths are rebased to be relative to baseDir like store entries.
 */
function mergeExistingWithSidecar(storeEntry, notesAbs, baseDir) {
  const storeRec = storeEntry && typeof storeEntry === 'object' ? storeEntry : null;
  if (!notesAbs) return storeRec || {};
  const sidecarPath = getSidecarBundlePath(notesAbs);
  if (!sidecarPath || !fs.existsSync(sidecarPath)) return storeRec || {};
  const raw = readJsonFileSafe(sidecarPath, null);
  if (!raw || typeof raw !== 'object') return storeRec || {};

  const sidecarDir = path.dirname(sidecarPath);
  const rebase = (p) => {
    if (!p) return p || null;
    const abs = fromPortablePath(p, sidecarDir);
    return abs ? toPortablePath(abs, baseDir) : null;
  };
  const sidecarRec = { ...raw };
  if ('sheetMusicPath' in raw) sidecarRec.sheetMusicPath = rebase(raw.sheetMusicPath);
  if ('backingAudioPath' in raw) sidecarRec.backingAudioPath = rebase(raw.backingAudioPath);
  if (raw.stems && typeof raw.stems === 'object') {
    sidecarRec.stems = {};
    for (const [name, p] of Object.entries(raw.stems)) {
      if (p) sidecarRec.stems[name] = rebase(p);
    }
  }
  if (!storeRec) return sidecarRec;

  const storeTs = Date.parse(storeRec.updatedAt);
  const sidecarTs = Date.parse(sidecarRec.updatedAt);
  const sidecarNewer = Number.isFinite(sidecarTs) && (!Number.isFinite(storeTs) || sidecarTs > storeTs);
  const newer = sidecarNewer ? sidecarRec : storeRec;
  const older = sidecarNewer ? storeRec : sidecarRec;
  const merged = { ...older };
  for (const [k, v] of Object.entries(newer)) {
    if (v !== undefined) merged[k] = v; // explicit null from the newer record means "cleared"
  }
  return merged;
}

/**
 * Persist a bundle record to grimoire_bundles.json and (when inside writable Imports/ or existing sidecar)
 * write a portable <Base>.bundle.json sidecar alongside the notes file.
 */
function saveBundleRecord({
  storePath,
  projectRoot,
  importsDir = null,
  writeSidecar = false,
  record = {}
} = {}) {
  const baseDir = projectRoot || process.cwd();
  const store = loadBundlesStore(storePath);

  const notesAbs = record.notesPath && record.notesPath !== 'BUILTIN_DEMO'
    ? path.resolve(record.notesPath)
    : null;
  const portableNotes = notesAbs ? toPortablePath(notesAbs, baseDir) : (record.notesPath === 'BUILTIN_DEMO' ? 'BUILTIN_DEMO' : null);
  const key = portableNotes || (record.songId ? `song::${record.songId}` : null) || (record.fileName ? `file::${String(record.fileName).toLowerCase()}` : null);
  if (!key) {
    throw new Error('Cannot save bundle without a notesPath, songId, or fileName.');
  }

  let existingKey = Object.prototype.hasOwnProperty.call(store.bundles, key) ? key : null;
  if (!existingKey) {
    const targetNorm = notesAbs ? normalizeComparablePath(notesAbs) : null;
    const keyLower = key.toLowerCase();
    for (const [k, entry] of Object.entries(store.bundles)) {
      if (!entry || typeof entry !== 'object') continue;
      if (process.platform === 'win32' && k.toLowerCase() === keyLower) {
        existingKey = k;
        break;
      }
      if (targetNorm && entry.notesPath) {
        const entryAbs = fromPortablePath(entry.notesPath, baseDir);
        if (entryAbs && normalizeComparablePath(entryAbs) === targetNorm) {
          existingKey = k;
          break;
        }
      }
      if (record.songId && entry.songId && entry.songId === record.songId) {
        const entryAbs = entry.notesPath ? fromPortablePath(entry.notesPath, baseDir) : null;
        if (!entryAbs || !fs.existsSync(entryAbs)) {
          existingKey = k;
          break;
        }
      }
    }
  }
  const storeExisting = (existingKey ? store.bundles[existingKey] : null) || null;
  const existing = mergeExistingWithSidecar(storeExisting, notesAbs, baseDir);
  if (existingKey && existingKey !== key) {
    delete store.bundles[existingKey];
  }
  const nextSheetPath = record.sheetMusicPath !== undefined
    ? toPortablePath(record.sheetMusicPath, baseDir)
    : (existing.sheetMusicPath || null);
  const nextAudioPath = record.backingAudioPath !== undefined
    ? toPortablePath(record.backingAudioPath, baseDir)
    : (existing.backingAudioPath || null);

  let nextStems = existing.stems || null;
  if (record.stems !== undefined) {
    if (record.stems && typeof record.stems === 'object') {
      const portableMap = {};
      for (const stemName of [...STEM_NAMES, ...OPTIONAL_VOCAL_SUBSTEMS]) {
        if (record.stems[stemName]) {
          portableMap[stemName] = toPortablePath(record.stems[stemName], baseDir);
        }
      }
      nextStems = Object.keys(portableMap).length > 0 ? portableMap : null;
    } else {
      nextStems = null;
    }
  } else if (record.audioUnlinked === true && !nextAudioPath) {
    nextStems = null;
  }

  const nextStemMix = record.stemMix !== undefined
    ? normalizeStemMix(record.stemMix)
    : (existing.stemMix ? normalizeStemMix(existing.stemMix) : undefined);

  const nextAudioUnlinked = (nextAudioPath || nextStems)
    ? false
    : (record.audioUnlinked !== undefined ? Boolean(record.audioUnlinked) : Boolean(existing.audioUnlinked));
  const nextSheetUnlinked = nextSheetPath
    ? false
    : (record.sheetUnlinked !== undefined ? Boolean(record.sheetUnlinked) : Boolean(existing.sheetUnlinked));

  const nextEntry = {
    id: record.id || existing.id || record.songId || key,
    songId: record.songId || existing.songId || null,
    title: record.title !== undefined ? record.title : (existing.title || null),
    fileName: record.fileName || existing.fileName || (notesAbs ? path.basename(notesAbs) : null),
    notesPath: portableNotes || existing.notesPath || null,
    sheetMusicPath: nextSheetPath,
    backingAudioPath: nextAudioPath,
    stems: nextStems,
    stemMix: nextStemMix,
    audioUnlinked: nextAudioUnlinked,
    sheetUnlinked: nextSheetUnlinked,
    youtubeUrl: record.youtubeUrl !== undefined
      ? sanitizeExternalHttpUrl(record.youtubeUrl)
      : (existing.youtubeUrl || null),
    spotifyUrl: record.spotifyUrl !== undefined
      ? sanitizeExternalHttpUrl(record.spotifyUrl)
      : (existing.spotifyUrl || null),
    audioOffsetSec: clampAudioOffsetSec(
      record.audioOffsetSec !== undefined ? record.audioOffsetSec : (existing.audioOffsetSec ?? 0)
    ),
    audioTempoRatio: clampAudioTempoRatio(
      record.audioTempoRatio !== undefined ? record.audioTempoRatio : (existing.audioTempoRatio ?? 1.0)
    ),
    midiCleanupEnabled: record.midiCleanupEnabled !== undefined
      ? (typeof record.midiCleanupEnabled === 'boolean' ? record.midiCleanupEnabled : null)
      : (typeof existing.midiCleanupEnabled === 'boolean' ? existing.midiCleanupEnabled : null),
    transposeSemitones: clampTransposeSemitones(
      record.transposeSemitones !== undefined ? record.transposeSemitones : (existing.transposeSemitones ?? 0)
    ),
    vocalMix: record.vocalMix !== undefined
      ? normalizeVocalMix(record.vocalMix)
      : (existing.vocalMix ? normalizeVocalMix(existing.vocalMix) : undefined),
    lyricsOffsetSec: clampLyricsOffsetSec(
      record.lyricsOffsetSec !== undefined ? record.lyricsOffsetSec : (existing.lyricsOffsetSec ?? 0)
    ),
    karaokeKeyShiftSemitones: Math.max(
      -6,
      Math.min(6, Math.round(Number(record.karaokeKeyShiftSemitones !== undefined ? record.karaokeKeyShiftSemitones : (existing.karaokeKeyShiftSemitones ?? 0)) || 0))
    ),
    loudnessGainDb: (() => {
      const raw = Number(record.loudnessGainDb !== undefined ? record.loudnessGainDb : (existing.loudnessGainDb ?? 0));
      return Number.isFinite(raw) ? Math.round(Math.max(-12, Math.min(6, raw)) * 10) / 10 : 0;
    })(),
    updatedAt: new Date().toISOString()
  };

  store.bundles[key] = nextEntry;
  saveBundlesStore(storePath, store);

  let sidecarWrittenPath = null;
  if (notesAbs && notesAbs !== 'BUILTIN_DEMO') {
    const sidecarPath = getSidecarBundlePath(notesAbs);
    const inImportsDir = importsDir && normalizeComparablePath(path.dirname(notesAbs)) === normalizeComparablePath(importsDir);
    const hasSidecarAlready = sidecarPath && fs.existsSync(sidecarPath);

    if (sidecarPath && (writeSidecar || inImportsDir || hasSidecarAlready)) {
      const sidecarDir = path.dirname(sidecarPath);
      let sidecarStems = null;
      if (nextEntry.stems && typeof nextEntry.stems === 'object') {
        sidecarStems = {};
        for (const stemName of [...STEM_NAMES, ...OPTIONAL_VOCAL_SUBSTEMS]) {
          if (nextEntry.stems[stemName]) {
            sidecarStems[stemName] = toPortablePath(fromPortablePath(nextEntry.stems[stemName], baseDir), sidecarDir);
          }
        }
      }
      const sidecarPayload = {
        version: 1,
        title: nextEntry.title,
        notesFile: path.basename(notesAbs),
        sheetMusicPath: nextEntry.sheetMusicPath
          ? toPortablePath(fromPortablePath(nextEntry.sheetMusicPath, baseDir), sidecarDir)
          : null,
        backingAudioPath: nextEntry.backingAudioPath
          ? toPortablePath(fromPortablePath(nextEntry.backingAudioPath, baseDir), sidecarDir)
          : null,
        stems: sidecarStems,
        stemMix: nextEntry.stemMix,
        vocalMix: nextEntry.vocalMix,
        lyricsOffsetSec: nextEntry.lyricsOffsetSec,
        karaokeKeyShiftSemitones: nextEntry.karaokeKeyShiftSemitones,
        loudnessGainDb: nextEntry.loudnessGainDb,
        audioUnlinked: nextEntry.audioUnlinked,
        sheetUnlinked: nextEntry.sheetUnlinked,
        youtubeUrl: nextEntry.youtubeUrl,
        spotifyUrl: nextEntry.spotifyUrl,
        audioOffsetSec: nextEntry.audioOffsetSec,
        audioTempoRatio: nextEntry.audioTempoRatio,
        midiCleanupEnabled: nextEntry.midiCleanupEnabled,
        transposeSemitones: nextEntry.transposeSemitones,
        updatedAt: nextEntry.updatedAt
      };
      try {
        fs.writeFileSync(sidecarPath, JSON.stringify(sidecarPayload, null, 2), 'utf8');
        sidecarWrittenPath = sidecarPath;
      } catch {
        // Ignore read-only sidecar write failure; global store still persisted
      }
    }
  }

  return {
    key,
    record: nextEntry,
    sidecarPath: sidecarWrittenPath
  };
}

function removeBundleRecordForSong({ storePath, projectRoot, filePath, songId, fileName }) {
  const baseDir = projectRoot || process.cwd();
  const store = loadBundlesStore(storePath);
  let removed = false;

  for (const [k, rec] of Object.entries(store.bundles)) {
    if (!rec) continue;
    const recNotes = rec.notesPath && rec.notesPath !== 'BUILTIN_DEMO'
      ? fromPortablePath(rec.notesPath, baseDir)
      : null;

    let shouldDelete = false;
    if (filePath && filePath !== 'BUILTIN_DEMO') {
      if (recNotes) {
        shouldDelete = isSameFilePath(recNotes, filePath);
      } else if (rec.notesPath !== 'BUILTIN_DEMO') {
        shouldDelete = Boolean(songId && rec.songId && rec.songId === songId);
      }
    } else if (filePath === 'BUILTIN_DEMO') {
      shouldDelete = rec.notesPath === 'BUILTIN_DEMO';
    } else if (rec.notesPath !== 'BUILTIN_DEMO') {
      const hasExistingFile = Boolean(recNotes && fs.existsSync(recNotes));
      if (!hasExistingFile) {
        const matchId = Boolean(songId && rec.songId && rec.songId === songId);
        const matchName = Boolean(!songId && fileName && rec.fileName && rec.fileName.toLowerCase() === fileName.toLowerCase());
        shouldDelete = matchId || matchName;
      }
    }

    if (shouldDelete) {
      delete store.bundles[k];
      removed = true;
    }
  }

  if (removed) {
    saveBundlesStore(storePath, store);
  }
  return removed;
}

/**
 * Sync mapping formula:
 * targetAudioTime = songTime * audioTempoRatio + audioOffsetSec
 */
function getMappedBackingAudioTime(songTime, sync = {}) {
  const offset = clampAudioOffsetSec(sync?.audioOffsetSec ?? 0);
  const ratio = clampAudioTempoRatio(sync?.audioTempoRatio ?? 1.0);
  const rawAudioTime = Number(songTime || 0) * ratio + offset;
  return {
    rawAudioTime,
    clampedAudioTime: Math.max(0, rawAudioTime),
    isBeforeAudioStart: rawAudioTime < 0
  };
}

function getEffectiveBackingPlaybackRate(playbackSpeed = 1.0, audioTempoRatio = 1.0) {
  const speed = Math.max(0.25, Math.min(2.0, Number(playbackSpeed) || 1.0));
  const ratio = clampAudioTempoRatio(audioTempoRatio);
  return Math.round(speed * ratio * 100000) / 100000;
}

function computeAudioOffsetForBeat1(heardAudioSec, firstPlayableNoteSec = 0, audioTempoRatio = 1.0) {
  const heard = Number(heardAudioSec);
  const firstNote = Math.max(0, Number(firstPlayableNoteSec) || 0);
  const ratio = clampAudioTempoRatio(audioTempoRatio);
  if (!Number.isFinite(heard)) return 0;
  return clampAudioOffsetSec(heard - firstNote * ratio);
}

/**
 * Detect first musical onset time (in seconds) from float PCM samples (e.g. Web Audio channelData).
 * Uses 20ms sliding RMS energy with noise-floor estimation and short transient confirmation
 * so leading silence or YouTube intros are detected cleanly without triggering on room hiss.
 */
function detectFirstAudioOnsetSec(samples, sampleRate, maxScanSeconds = 35) {
  if (!samples || samples.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return null;
  }

  const hopSamples = Math.max(128, Math.floor(sampleRate * 0.02)); // 20ms resolution
  const maxSamples = Math.min(samples.length, Math.floor(sampleRate * maxScanSeconds));
  const frameRms = [];

  for (let start = 0; start + hopSamples <= maxSamples; start += hopSamples) {
    let sumSq = 0;
    for (let i = start; i < start + hopSamples; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    frameRms.push(Math.sqrt(sumSq / hopSamples));
  }

  if (frameRms.length === 0) return null;

  let peakRms = 0;
  for (const r of frameRms) {
    if (r > peakRms) peakRms = r;
  }
  if (peakRms < 0.008) return null; // Essentially silent file

  const sortedRms = frameRms.slice().sort((a, b) => a - b);
  const noiseFloor = sortedRms[Math.floor(sortedRms.length * 0.2)] || 0;
  const threshold = Math.max(0.012, noiseFloor * 3.5, peakRms * 0.08);

  for (let idx = 0; idx < frameRms.length; idx++) {
    if (frameRms[idx] >= threshold) {
      const nextRms = frameRms[idx + 1] ?? frameRms[idx];
      // Require sustained note body or strong attack (filters 20ms click/pop)
      if (nextRms >= threshold * 0.65 || frameRms[idx] >= peakRms * 0.2) {
        return Math.round(((idx * hopSamples) / sampleRate) * 1000) / 1000;
      }
    }
  }

  return null;
}

module.exports = {
  BUNDLE_STORE_FILENAME,
  BACKING_AUDIO_EXTS,
  SHEET_REF_EXTS,
  SAFE_SHEET_OPEN_EXTS,
  isSafeSheetReferencePath,
  STEM_NAMES,
  OPTIONAL_VOCAL_SUBSTEMS,
  createDefaultStemMix,
  normalizeStemMix,
  isStemAudibleInMix,
  findSiblingStemsMap,
  clampAudioOffsetSec,
  clampAudioTempoRatio,
  clampTransposeSemitones,
  normalizeComparablePath,
  isSameFilePath,
  toPortablePath,
  fromPortablePath,
  getSidecarBundlePath,
  loadBundlesStore,
  saveBundlesStore,
  resolveBundleForSong,
  saveBundleRecord,
  removeBundleRecordForSong,
  getMappedBackingAudioTime,
  getEffectiveBackingPlaybackRate,
  computeAudioOffsetForBeat1,
  detectFirstAudioOnsetSec
};
