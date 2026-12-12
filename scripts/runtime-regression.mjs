import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname.replace(/^\/+([A-Za-z]):/, '$1:/');
const output = await mkdtemp(join(root, '.runtime-regression-'));
try {
  execFileSync(process.execPath, [join(root, 'node_modules', 'typescript', 'bin', 'tsc'),
    '--ignoreConfig',
    'api/chat.ts', 'api/financialContext.ts', 'src/services/ledgerEngine.ts', 'src/types/database.ts',
    '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
    '--esModuleInterop', '--skipLibCheck', '--types', 'node', '--outDir', output,
  ], { cwd: root, stdio: 'inherit' });
  const { default: handler } = await import(pathToFileURL(join(output, 'api/chat.js')).href);
  const response = {
    statusCode: 0,
    body: undefined,
    setHeader() {},
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
  await handler({ method: 'POST', headers: {}, body: {} }, response);
  if (response.statusCode !== 401 || response.body?.error !== 'Sesi tidak valid.') {
    throw new Error(`unexpected response: ${response.statusCode}`);
  }
  console.log('runtime regression: PASS (compiled NodeNext entry loaded; unauthenticated request returned 401)');
} finally {
  await rm(output, { recursive: true, force: true });
}
