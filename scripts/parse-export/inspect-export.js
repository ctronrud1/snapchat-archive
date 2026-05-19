import 'dotenv/config';
import fs from 'fs-extra';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createObjectCsvWriter } from 'csv-writer';
import dayjs from 'dayjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

const extensionGroups = {
  json: new Set(['.json']),
  html: new Set(['.html', '.htm']),
  image: new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic', '.heif', '.bmp', '.tif', '.tiff']),
  video: new Set(['.mp4', '.mov', '.m4v', '.webm', '.avi', '.mkv']),
  csv: new Set(['.csv'])
};

function resolveProjectPath(value, fallback) {
  const rawValue = value || fallback;
  return path.isAbsolute(rawValue) ? rawValue : path.resolve(rootDir, rawValue);
}

function classifyFile(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  for (const [type, extensions] of Object.entries(extensionGroups)) {
    if (extensions.has(extension)) {
      return type;
    }
  }

  return 'unknown';
}

async function walkDirectory(directory, baseDir = directory) {
  if (!(await fs.pathExists(directory))) {
    return [];
  }

  const entries = await fs.readdir(directory, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    if (entry.name === '.gitkeep') {
      continue;
    }

    const fullPath = path.join(directory, entry.name);
    const relativePath = path.relative(baseDir, fullPath) || '.';

    if (entry.isDirectory()) {
      results.push({
        relativePath,
        type: 'folder',
        extension: '',
        sizeBytes: '',
        modifiedAt: ''
      });
      results.push(...await walkDirectory(fullPath, baseDir));
      continue;
    }

    if (entry.isFile()) {
      const stat = await fs.stat(fullPath);
      results.push({
        relativePath,
        type: classifyFile(fullPath),
        extension: path.extname(fullPath).toLowerCase(),
        sizeBytes: stat.size,
        modifiedAt: stat.mtime.toISOString()
      });
    }
  }

  return results.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

function summarizeInventory(records) {
  const summary = {
    folders: 0,
    json: 0,
    html: 0,
    image: 0,
    video: 0,
    csv: 0,
    unknown: 0
  };

  for (const record of records) {
    if (record.type === 'folder') {
      summary.folders += 1;
    } else {
      summary[record.type] = (summary[record.type] || 0) + 1;
    }
  }

  return summary;
}

function buildReport({ exportDir, records, summary }) {
  const lines = [
    'Snapchat Export Inventory Report',
    `Generated: ${dayjs().format('YYYY-MM-DD HH:mm:ss')}`,
    `Export directory: ${exportDir}`,
    '',
    'Summary',
    `- Folders: ${summary.folders}`,
    `- JSON files: ${summary.json}`,
    `- HTML files: ${summary.html}`,
    `- Image files: ${summary.image}`,
    `- Video files: ${summary.video}`,
    `- CSV files: ${summary.csv}`,
    `- Unknown files: ${summary.unknown}`,
    '',
    'Inventory'
  ];

  if (records.length === 0) {
    lines.push('- No files or folders found. Add unzipped export contents to data/raw-export and run again.');
  } else {
    for (const record of records) {
      const size = record.sizeBytes === '' ? '' : ` (${record.sizeBytes} bytes)`;
      lines.push(`- [${record.type}] ${record.relativePath}${size}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

export async function inspectExport(options = {}) {
  const exportDir = resolveProjectPath(options.exportDir || process.env.SNAPCHAT_EXPORT_DIR, './data/raw-export');
  const csvPath = path.join(rootDir, 'output/csv/export_inventory.csv');
  const reportPath = path.join(rootDir, 'output/timeline/export_inventory_report.txt');

  await fs.ensureDir(path.dirname(csvPath));
  await fs.ensureDir(path.dirname(reportPath));

  const records = await walkDirectory(exportDir);
  const summary = summarizeInventory(records);

  const csvWriter = createObjectCsvWriter({
    path: csvPath,
    header: [
      { id: 'relativePath', title: 'relative_path' },
      { id: 'type', title: 'type' },
      { id: 'extension', title: 'extension' },
      { id: 'sizeBytes', title: 'size_bytes' },
      { id: 'modifiedAt', title: 'modified_at' }
    ]
  });

  await csvWriter.writeRecords(records);
  await fs.writeFile(reportPath, buildReport({ exportDir, records, summary }), 'utf8');

  return { exportDir, csvPath, reportPath, summary, count: records.length };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await inspectExport();
  console.log(`Inspected ${result.count} entries from ${result.exportDir}`);
  console.log(`CSV inventory: ${result.csvPath}`);
  console.log(`Readable report: ${result.reportPath}`);
}
