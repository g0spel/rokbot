import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readHostPackageVersion } from '../src/server/rpc.js';

function makeLayout(dirs: string[], manifestDir: string, version: string): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rokbot-host-version-'));
  for (const dir of dirs) fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, manifestDir, 'package.json'), JSON.stringify({ version }));
  return root;
}

describe('readHostPackageVersion', () => {
  it('reads the manifest one level up in the standalone bundle layout', () => {
    // <install>/dist/cli.standalone.mjs with <install>/package.json
    const root = makeLayout(['install/dist'], 'install', '9.9.9');
    const moduleUrl = pathToFileURL(path.join(root, 'install/dist/cli.standalone.mjs')).href;
    expect(readHostPackageVersion(moduleUrl)).toBe('9.9.9');
  });

  it('reads the manifest two levels up in the source tree layout', () => {
    // packages/host-native/src/server/rpc.ts with packages/host-native/package.json
    const root = makeLayout(['pkg/src/server'], 'pkg', '8.8.8');
    const moduleUrl = pathToFileURL(path.join(root, 'pkg/src/server/rpc.ts')).href;
    expect(readHostPackageVersion(moduleUrl)).toBe('8.8.8');
  });

  it('falls back to 0.0.0 instead of a stale hardcoded release', () => {
    const root = makeLayout(['install/dist'], 'install', '');
    const moduleUrl = pathToFileURL(path.join(root, 'install/dist/cli.standalone.mjs')).href;
    expect(readHostPackageVersion(moduleUrl)).toBe('0.0.0');
  });
});
