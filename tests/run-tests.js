#!/usr/bin/env node
/**
 * Cross-platform launcher for the College of Keys regression test suite (Issues #133, #158-#161, #228, #245).
 * 1. Runs pure Node unit tests (`tests/*.test.js`).
 * 2. Runs Python ML unit tests (`tests/python_ml.test.py`).
 * 3. Unless `--unit-only` is passed, runs headless Electron unit + BrowserWindow DOM tests (`tests/regression.test.js`).
 */
const { spawnSync } = require('child_process');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const unitOnly = process.argv.includes('--unit-only');
const nodeUnitTests = [
  path.join(__dirname, 'karaoke-and-lyrics.test.js'),
  path.join(__dirname, 'legends-and-preview.test.js'),
  path.join(__dirname, 'crowd-fail-state.test.js'),
  path.join(__dirname, 'highway-practice-tools.test.js'),
  path.join(__dirname, 'save-backup.test.js'),
  path.join(__dirname, 'midi-output.test.js'),
  path.join(__dirname, 'arcane-drills.test.js'),
  path.join(__dirname, 'karaoke-stage-ecosystem.test.js'),
  path.join(__dirname, 'pipeline-pro.test.js'),
  path.join(__dirname, 'd20-and-main.test.js')
];
const testEntry = path.join(__dirname, 'regression.test.js');

const nodeRes = spawnSync(process.execPath, ['--test', ...nodeUnitTests], {
  cwd: repoRoot,
  stdio: 'inherit'
});
if (nodeRes.status !== 0) {
  process.exit(typeof nodeRes.status === 'number' ? nodeRes.status : 1);
}

// Run Python ML unit tests (#228)
const pyBin = process.platform === 'win32' ? 'python' : 'python3';
const pyRes = spawnSync(pyBin, [path.join(__dirname, 'python_ml.test.py'), '-v'], {
  cwd: repoRoot,
  stdio: 'inherit'
});
if (pyRes.status !== 0) {
  process.exit(typeof pyRes.status === 'number' ? pyRes.status : 1);
}

if (unitOnly) {
  process.exit(0);
}

// Defer require('electron') so --unit-only runs cleanly without Electron binaries (#245)
const electronBin = require('electron');
const isHeadlessLinux = process.platform === 'linux' && !process.env.DISPLAY;

let cmd = electronBin;
let args = ['--no-sandbox', testEntry];

if (isHeadlessLinux) {
  cmd = 'xvfb-run';
  args = ['-a', electronBin, '--no-sandbox', testEntry];
}

const res = spawnSync(cmd, args, {
  cwd: repoRoot,
  stdio: 'inherit'
});

process.exit(typeof res.status === 'number' ? res.status : 1);
