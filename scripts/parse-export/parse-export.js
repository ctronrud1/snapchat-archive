import 'dotenv/config';
import fs from 'fs-extra';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

const likelyTimestampPattern = /(time|timestamp|date|created|updated|sent|received|opened)/i;

function resolveProjectPath(value, fallback) {
  const rawValue = value || fallback;
  return path.isAbsolute(rawValue) ? rawValue : path.resolve(rootDir, rawValue);
}

async function findJsonFiles(directory, baseDir = directory) {
  if (!(await fs.pathExists(directory))) {
    return [];
  }

  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await findJsonFiles(fullPath, baseDir));
    } else if (entry.isFile() && path.extname(entry.name).toLowerCase() === '.json') {
      files.push({
        absolutePath: fullPath,
        relativePath: path.relative(baseDir, fullPath)
      });
    }
  }

  return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

function summarizeValue(value) {
  if (Array.isArray(value)) {
    return {
      type: 'array',
      length: value.length,
      sampleItemType: value.length > 0 ? summarizeValue(value[0]).type : null
    };
  }

  if (value && typeof value === 'object') {
    return {
      type: 'object',
      keyCount: Object.keys(value).length,
      keys: Object.keys(value).slice(0, 50)
    };
  }

  return {
    type: value === null ? 'null' : typeof value
  };
}

function findTimestampFields(value, prefix = '') {
  const fields = new Set();

  if (Array.isArray(value)) {
    for (const item of value.slice(0, 25)) {
      for (const field of findTimestampFields(item, prefix)) {
        fields.add(field);
      }
    }
    return [...fields].sort();
  }

  if (!value || typeof value !== 'object') {
    return [];
  }

  for (const [key, childValue] of Object.entries(value)) {
    const fieldPath = prefix ? `${prefix}.${key}` : key;

    if (likelyTimestampPattern.test(key)) {
      fields.add(fieldPath);
    }

    if (childValue && typeof childValue === 'object') {
      for (const nestedField of findTimestampFields(childValue, fieldPath)) {
        fields.add(nestedField);
      }
    }
  }

  return [...fields].sort();
}

function summarizeParsedJson(parsed) {
  const topLevel = summarizeValue(parsed);

  return {
    topLevel,
    topLevelKeys: parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? Object.keys(parsed) : [],
    arrayLength: Array.isArray(parsed) ? parsed.length : null,
    likelyTimestampFields: findTimestampFields(parsed)
  };
}

export async function parseExport(options = {}) {
  const exportDir = resolveProjectPath(options.exportDir || process.env.SNAPCHAT_EXPORT_DIR, './data/raw-export');
  const metadataPath = options.metadataPath
    ? resolveProjectPath(options.metadataPath, './data/metadata/json_schema_summary.json')
    : path.join(rootDir, 'data/metadata/json_schema_summary.json');
  await fs.ensureDir(path.dirname(metadataPath));

  const jsonFiles = await findJsonFiles(exportDir);
  const summaries = [];

  for (const file of jsonFiles) {
    try {
      const content = await fs.readFile(file.absolutePath, 'utf8');
      const parsed = JSON.parse(content);
      summaries.push({
        file: file.relativePath,
        valid: true,
        ...summarizeParsedJson(parsed)
      });
    } catch (error) {
      summaries.push({
        file: file.relativePath,
        valid: false,
        error: error.message
      });
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    exportDir,
    jsonFileCount: jsonFiles.length,
    files: summaries
  };

  await fs.writeJson(metadataPath, payload, { spaces: 2 });
  return { metadataPath, jsonFileCount: jsonFiles.length };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await parseExport();
  console.log(`Summarized ${result.jsonFileCount} JSON files`);
  console.log(`Metadata summary: ${result.metadataPath}`);
}
