import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs-extra';
import os from 'node:os';
import path from 'node:path';
import { inspectExport } from '../scripts/parse-export/inspect-export.js';

test('inspect-export runs when raw export is empty', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'snapchat-archive-empty-export-'));

  const result = await inspectExport({ exportDir: tempDir });

  assert.equal(result.count, 0);
  assert.equal(await fs.pathExists('output/csv/export_inventory.csv'), true);
  assert.equal(await fs.pathExists('output/timeline/export_inventory_report.txt'), true);
});
