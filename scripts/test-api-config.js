import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const clientRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const expectedApiUrl = 'https://crm-server-i0nz.onrender.com/api/v1';
let failures = 0;

function report(name, error) {
  if (error) {
    failures += 1;
    console.log(`FAIL ${name}: ${error}`);
  } else {
    console.log(`PASS ${name}`);
  }
}

function check(name, run) {
  try {
    run();
    report(name);
  } catch (error) {
    report(name, error.message);
  }
}

async function collectSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectSourceFiles(entryPath));
    } else if (/\.(js|jsx|mjs)$/.test(entry.name)) {
      files.push(entryPath);
    }
  }
  return files;
}

const productionEnv = await readFile(path.join(clientRoot, '.env.production'), 'utf8');
const productionApiUrl = productionEnv.match(/^VITE_API_URL=(.*)$/m)?.[1]?.trim();
const sourceFiles = await collectSourceFiles(path.join(clientRoot, 'src'));
const sourceEntries = await Promise.all(sourceFiles.map(async (file) => [
  file,
  await readFile(file, 'utf8'),
]));

check('VITE_API_URL is configured for production', () => {
  assert.equal(productionApiUrl, expectedApiUrl);
});

check('Production API base URL uses HTTPS', () => {
  assert.equal(new URL(productionApiUrl).protocol, 'https:');
});

check('Production API URL does not point to localhost', () => {
  assert.doesNotMatch(new URL(productionApiUrl).hostname, /^(localhost|127\.0\.0\.1)$/i);
});

check('Production API base contains /api/v1 exactly once', () => {
  assert.equal((productionApiUrl.match(/\/api\/v1/gi) || []).length, 1);
  assert.equal(new URL(productionApiUrl).pathname.replace(/\/+$/, ''), '/api/v1');
});

check('Frontend source has no hardcoded localhost API URLs', () => {
  const localApiUrl = /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/api\/v1/i;
  const matches = sourceEntries
    .filter(([, source]) => localApiUrl.test(source))
    .map(([file]) => path.relative(clientRoot, file));
  assert.deepEqual(matches, []);
});

check('API request modules do not repeat the /api/v1 prefix', () => {
  const apiPrefix = /\/api\/v1(?:\/|["'`])/i;
  const matches = sourceEntries
    .filter(([file, source]) => (
      path.relative(clientRoot, file) !== path.join('src', 'config', 'api.js')
      && apiPrefix.test(source)
    ))
    .map(([file]) => path.relative(clientRoot, file));
  assert.deepEqual(matches, []);
});

check('API requests use the centralized Axios client', () => {
  const disallowedNetworkCalls = /\b(?:axios\s*(?:\.|\()|fetch\s*\()/;
  const violations = sourceEntries
    .filter(([file, source]) => (
      path.relative(clientRoot, file) !== path.join('src', 'services', 'api.js')
      && disallowedNetworkCalls.test(source)
    ))
    .map(([file]) => path.relative(clientRoot, file));
  assert.deepEqual(violations, []);

  const apiClient = sourceEntries.find(([file]) => (
    path.relative(clientRoot, file) === path.join('src', 'services', 'api.js')
  ))?.[1];
  assert.ok(apiClient?.includes("from '../config/api.js'"));
});

if (failures > 0) {
  console.error(`API configuration checks failed: ${failures}`);
  process.exitCode = 1;
} else {
  console.log('All API configuration checks passed.');
}
