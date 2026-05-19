import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs-extra';
import os from 'node:os';
import path from 'node:path';
import { setupProject, expectedDirectories } from '../scripts/setup.js';

test('setup creates expected folders and .gitkeep files', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'snapchat-archive-setup-'));

  await setupProject(tempDir);

  for (const directory of expectedDirectories) {
    assert.equal(await fs.pathExists(path.join(tempDir, directory)), true);
    assert.equal(await fs.pathExists(path.join(tempDir, directory, '.gitkeep')), true);
  }
});
