import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { parseEnv, promisify } from 'node:util';
import { createClient } from '@supabase/supabase-js';
import { bookingWindow, shift } from '../../app/book/dates.ts';
import { compete } from './browser.mjs';
import { localPlan, previewPlan, scenario, validate, metrics } from './cases.mjs';
import { summarize } from './summary.mjs';

const exec = promisify(execFile);
const dev = parseEnv(readFileSync('.env.local', 'utf8'));
const { C01_TOKEN: token } = parseEnv(readFileSync('.env.c01.local', 'utf8'));
const project = 'https://bydrmpwhwiipzowlgovk.supabase.co';
assert.equal(dev.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, ''), project);
assert.ok(token && dev.BOOKING_RPC_TOKEN);
const client = createClient(project, dev.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const dir = 'output/concurrency';
const pending = dir + '/pending.json';
mkdirSync(dir, { recursive: true });
const save = (path, value, flag = 'w') =>
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n', { flag });

const previewBase = 'https://sol-mare-6rb1ws6mt-willy0126s-projects.vercel.app';
const previewCommit = 'e017300e021e99e1c42da9963ba318570ab94952';
function secret(path, key) {
  const value = parseEnv(readFileSync(path, 'utf8'))[key];
  assert.ok(value, 'Missing ' + key);
  return value;
}
function access(preview) {
  return preview
    ? { 'x-vercel-protection-bypass': secret('.env.preview-test.local', 'K6_PREVIEW_KEY') }
    : {};
}
async function inspect(f, cleanup = false) {
  const unique = new Map();
  for (const q of f.requests) {
    if (!unique.has(q.requestId))
      unique.set(q.requestId, {
        id: q.requestId,
        email: q.email,
        name: q.name,
        arrival: q.arrival,
        departure: q.departure,
      });
  }
  assert.equal(f.project, project);
  assert.equal(f.schema, f.preview ? 'booking_preview' : 'booking');
  const { data, error } = await client.rpc('sol_mare_qa_round', {
    token: f.preview ? secret('.env.qa-preview.local', 'PREVIEW_QA_TOKEN') : token,
    preview: f.preview,
    fixtures: [...unique.values()],
    cleanup,
  });
  if (error) throw new Error('Verification RPC failed ' + error.code);
  return data;
}
async function api(url, body) {
  const preview = url === previewBase + '/api/reservations';
  assert.ok(preview || /^http:\/\/127\.0\.0\.1:\d+\/api\/reservations$/.test(url));
  const begin = Date.now();
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...access(preview) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  });
  const data = await response.json();
  return { ...data, begin, end: Date.now(), status: response.status, requestId: body.requestId };
}
async function inventory(url, arrival, departure) {
  const result = await api(url, {
    action: 'availability',
    arrival,
    departure,
    adults: 2,
    children: 0,
  });
  assert.equal(result.status, 200);
  return result.units.sort((a, b) => a.id.localeCompare(b.id));
}
async function prepare(url, code, size) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const { last } = bookingWindow();
  const span = code === 'C03' ? 6 : code === 'C04' ? 4 : 2;
  for (
    let arrival = shift(today, 7);
    shift(arrival, span > 2 ? 2 : 0) <= last;
    arrival = shift(arrival, 1)
  ) {
    const departure = shift(arrival, span);
    const before = await inventory(url, arrival, departure);
    const needed = ['C02', 'C05', 'C06', 'C07'].includes(code)
      ? ['essential-1', 'essential-2']
      : ['signature-1'];
    if (code === 'C08') needed.push('essential-1');
    if (needed.every((id) => before.some((u) => u.id === id))) {
      const requests = scenario(code, size, arrival, before);
      return { requests, arrival, departure, before };
    }
  }
  throw new Error('No vacant dates for ' + code);
}
async function checkStock(url, f, rows) {
  const windows = [[f.arrival, f.departure]];
  if (['C03', 'C04'].includes(f.code)) {
    for (let day = f.arrival; day < f.departure; day = shift(day, 2))
      windows.push([day, shift(day, 2)]);
  }
  for (const [arrival, departure] of windows) {
    const actual = await inventory(url, arrival, departure);
    const expected = f.before.filter(
      (u) => !rows.some((r) => r.unit === u.id && r.arrival < departure && r.departure > arrival),
    );
    if (arrival === f.arrival && departure === f.departure)
      assert.deepEqual(actual, expected, 'Inventory changed');
    else
      assert.equal(
        actual.some((u) => u.id === 'signature-1'),
        expected.some((u) => u.id === 'signature-1'),
      );
  }
}
async function clean(url, f) {
  const before = await inspect(f);
  const result = await inspect(f, true);
  assert.equal(result.removed, before.rows.length);
  assert.equal((await inspect(f)).rows.length, 0);
  await checkStock(url, f, []);
  unlinkSync(pending);
}
async function burst(url, f, path, report) {
  const input = path + '.input.json';
  save(input, { url, requests: f.requests, preview: f.preview });
  const binary = existsSync('C:/Program Files/k6/k6.exe') ? 'C:/Program Files/k6/k6.exe' : 'k6';
  const { PATH, SystemRoot, TEMP, HOME, USERPROFILE } = process.env;
  const env = {
    PATH,
    SystemRoot,
    TEMP,
    HOME,
    USERPROFILE,
    K6_NO_USAGE_REPORT: 'true',
    INPUT: '../../' + input,
    PREVIEW_KEY: access(f.preview)['x-vercel-protection-bypass'] || '',
  };
  const args = [
    'run',
    '--quiet',
    '--log-format',
    'raw',
    '--console-output',
    path + '.log',
    '--out',
    'json=' + path + '.ndjson',
    'tests/concurrency/reserve.js',
  ];
  try {
    await exec(binary, args, { env, timeout: 42000 });
  } catch (error) {
    if (error.code !== 99) throw error;
    report.thresholdFailure = true;
  }
  const lines = readFileSync(path + '.log', 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  report.responses = lines.map((line) => JSON.parse(line));
}
async function round(url, run, code, size, index, preview) {
  const path = dir + '/' + run + '-' + code + '-' + size + '-' + index;
  const f = {
    project,
    run,
    code,
    index,
    size,
    preview,
    schema: preview ? 'booking_preview' : 'booking',
    ...(await prepare(url, code, size)),
  };
  const baseline = await inspect(f);
  assert.equal(baseline.rows.length, 0);
  f.deadlocks = baseline.deadlocks;
  save(pending, f, 'wx');
  const report = { fixture: f, responses: [], passed: false, restored: false };
  try {
    if (code === 'C08') await compete(url, f, path, () => save(pending, f), report.responses);
    else if (['C06', 'C07'].includes(code)) {
      // Never feed a previous confirmation back into the retry request.
      for (const req of f.requests) {
        const response = await api(url, req);
        report.responses.push(response);
        if (response.status !== 200) break;
      }
    } else await burst(url, f, path, report);
    report.db = await inspect(f);
    report.stats = metrics(report.responses);
    await checkStock(url, f, report.db.rows);
    report.overlapMs = validate(f, report.responses, report.db);
    assert.ok(!report.thresholdFailure);
    report.passed = true;
  } catch (error) {
    report.failure = error.message;
    throw error;
  } finally {
    save(path + '.json', report);
    if (
      report.responses.length === size &&
      report.responses.every((r) => [200, 409].includes(r.status))
    ) {
      try {
        await clean(url, f);
        report.restored = true;
      } catch (error) {
        report.cleanupFailure = error.message;
        throw error;
      } finally {
        save(path + '.json', report);
      }
    } else console.error('Pending round: confirm completion before --recover');
  }
  console.log(
    f.schema,
    code,
    size,
    index,
    'PASS',
    report.stats.p95,
    'ms',
    report.db.rows.length,
    'rows restored',
  );
}

async function suite(url, preview, plan) {
  const run = crypto.randomUUID();
  const { stdout } = await exec('git', ['rev-parse', '--short', 'HEAD']);
  const dirty = (await exec('git', ['status', '--porcelain'])).stdout.length > 0;
  const revision = preview ? previewCommit : stdout.trim() + (dirty ? ' + local changes' : '');
  console.log('Run', run, revision);
  try {
    for (const [code, size, count] of plan) {
      for (let i = 1; i <= count; i++) await round(url, run, code, size, i, preview);
    }
  } finally {
    summarize(dir, run, revision, plan, preview);
  }
}

async function runTests(url) {
  const remote = previewBase + '/api/reservations';
  const flag = process.argv[2];
  if (existsSync(pending)) {
    const prior = JSON.parse(readFileSync(pending, 'utf8'));
    assert.ok(prior.code, 'Legacy C01 record requires manual verification');
    const state = await inspect(prior);
    console.log('Pending', prior.run, state.rows.length);
    assert.equal(flag, '--recover', 'Confirm all previous requests ended before recovery');
    await clean(prior.preview ? remote : url, prior);
    return;
  }
  if (flag === '--recover') return;
  assert.ok(!flag || flag === '--preview' || /^C0[1-8]$/.test(flag), 'Invalid test case');
  const plan = flag?.startsWith('C') ? localPlan.filter(([c]) => c === flag) : localPlan;
  assert.ok(plan.length);
  await suite(url, false, plan);
  if (flag === '--preview') {
    await exec('git', ['diff', '--exit-code', previewCommit, '--', 'app']);
    await suite(remote, true, previewPlan);
  }
}
// Bind a fresh production build to loopback only. No user-supplied target URL.
const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const { port } = probe.address();
await new Promise((resolve) => probe.close(resolve));
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
  {
    env: { ...process.env, ...dev, VERCEL_ENV: 'development', NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'inherit'],
  },
);
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Next.js startup timed out')), 30000);
    server.once('exit', () => {
      clearTimeout(timer);
      reject(new Error('Next.js stopped'));
    });
    server.stdout.on('data', (chunk) => {
      if (/ready/i.test(String(chunk))) {
        clearTimeout(timer);
        resolve();
      }
    });
  });
  await runTests('http://127.0.0.1:' + port + '/api/reservations');
} finally {
  server.kill();
}
