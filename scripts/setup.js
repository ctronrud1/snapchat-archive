import fs from 'fs-extra';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

export const expectedDirectories = [
  'data/raw-export',
  'data/processed',
  'data/metadata',
  'downloads',
  'downloads/images',
  'downloads/videos',
  'downloads/grouped-by-year',
  'scripts/parse-export',
  'scripts/chrome-automation',
  'scripts/organization',
  'logs',
  'output',
  'output/timeline',
  'output/csv',
  'docs'
];

export async function setupProject(baseDir = rootDir) {
  for (const directory of expectedDirectories) {
    const fullPath = path.join(baseDir, directory);
    await fs.ensureDir(fullPath);
    await fs.ensureFile(path.join(fullPath, '.gitkeep'));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await setupProject();
  console.log(`Created project folders and .gitkeep files under ${rootDir}`);
}
