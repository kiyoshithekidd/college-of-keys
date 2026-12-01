'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');

const { createD20TrayRoller } = require('../d20-roller');

test('#228 & #251 d20-roller reduced-motion CPU fallback settles cleanly and supports fastSettle/dispose', () => {
  let settledFace = null;
  const roller = createD20TrayRoller(null, {
    reducedMotion: true,
    onSettled: (face) => {
      settledFace = face;
    }
  });
  assert.ok(roller.isFallback, 'null container / reducedMotion must use CPU fallback');
  assert.equal(roller.isSettled(), true);
  assert.ok(Number.isInteger(settledFace) && settledFace >= 1 && settledFace <= 20);
  assert.equal(roller.fastSettle(), settledFace);
  assert.doesNotThrow(() => roller.dispose());
});

test('#228 main.js registers safe IPC handlers and rejects non-directory open-folder-in-explorer paths', async () => {
  const handlers = new Map();
  const fakeElectron = {
    app: {
      whenReady: () => ({ then: () => {} }),
      on: () => {},
      quit: () => {}
    },
    BrowserWindow: class FakeBrowserWindow {
      static fromWebContents() { return null; }
      static getAllWindows() { return []; }
    },
    session: {
      defaultSession: {
        setPermissionRequestHandler: () => {},
        setPermissionCheckHandler: () => {}
      }
    },
    ipcMain: {
      handle: (channel, fn) => handlers.set(channel, fn)
    },
    dialog: {
      showSaveDialog: async () => ({ canceled: true }),
      showOpenDialog: async () => ({ canceled: true, filePaths: [] })
    },
    shell: {
      openPath: async () => ''
    }
  };

  const origLoad = Module._load;
  const mainPath = require.resolve('../main.js');
  delete require.cache[mainPath];
  Module._load = function (request, parent, isMain) {
    if (request === 'electron') return fakeElectron;
    return origLoad.apply(this, arguments);
  };
  try {
    require('../main.js');
  } finally {
    Module._load = origLoad;
    delete require.cache[mainPath];
  }

  assert.ok(handlers.has('show-save-backup-dialog'));
  assert.ok(handlers.has('show-open-backup-dialog'));
  assert.ok(handlers.has('show-open-lyrics-dialog'));
  assert.ok(handlers.has('open-folder-in-explorer'));

  const openFolder = handlers.get('open-folder-in-explorer');
  const tmpFile = path.join(os.tmpdir(), `cok-not-a-dir-${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, 'hi', 'utf8');
  try {
    const res = await openFolder({}, tmpFile);
    assert.equal(res.ok, false, 'open-folder-in-explorer must reject a regular file');
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
});
