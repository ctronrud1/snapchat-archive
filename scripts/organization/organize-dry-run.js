import 'dotenv/config';
import fs from 'fs-extra';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

const metadataPath = path.join(rootDir, 'data/metadata/json_schema_summary.json');

async function main() {
  console.log('DRY RUN ONLY: no files will be moved, renamed, edited, or deleted.');

  if (!(await fs.pathExists(metadataPath))) {
    console.log('No metadata summary found yet. Run npm run parse:export after adding export files.');
    return;
  }

  const metadata = await fs.readJson(metadataPath);
  const validFiles = metadata.files?.filter((file) => file.valid) ?? [];
  const invalidFiles = metadata.files?.filter((file) => !file.valid) ?? [];

  console.log(`Would review ${validFiles.length} valid JSON summaries.`);
  console.log(`Would skip or flag ${invalidFiles.length} invalid JSON files.`);
  console.log('Would group media only after parser rules are confirmed from the export schema.');
  console.log('Would write organized output under downloads/grouped-by-year and output, keeping raw export files unchanged.');
}

await main();
