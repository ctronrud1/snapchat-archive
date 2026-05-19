import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs-extra';
import os from 'node:os';
import path from 'node:path';
import { parseExport } from '../scripts/parse-export/parse-export.js';

test('parse-export records invalid JSON without crashing', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'snapchat-archive-invalid-json-'));
  const metadataPath = path.join(tempDir, 'metadata', 'json_schema_summary.json');
  await fs.ensureDir(path.join(tempDir, 'example'));
  await fs.writeFile(path.join(tempDir, 'example', 'bad.json'), '{ invalid json', 'utf8');

  const result = await parseExport({ exportDir: tempDir, metadataPath });
  const summary = await fs.readJson(result.metadataPath);

  assert.equal(result.jsonFileCount, 1);
  assert.equal(summary.files[0].valid, false);
  assert.match(summary.files[0].error, /JSON/);
});
