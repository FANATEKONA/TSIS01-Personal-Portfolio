import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const backend = dirname(dirname(fileURLToPath(import.meta.url)));
const fixtureAccess = 'workerd-test-fixture-' + 'x'.repeat(24);
const state = await mkdtemp(join(tmpdir(), 'terminal-workerd-'));
const windows = process.platform === 'win32';
const origin = 'http://127.0.0.1:4176';
const port = 8788;
const server = 'http://127.0.0.1:' + port;
const wrangler = 'npx --yes wrangler@4.170.0';
const observations = [];
const fixture = createServer(async (request, response) => {
  try {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const { model, max_tokens, stream, messages, response_format, reasoning_effort } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const verified = request.method === 'POST' && request.url === '/v1/chat/completions' &&
      request.headers.authorization === 'Bearer synthetic-fixture-value' &&
      request.headers['content-type'] === 'application/json' &&
      model === 'mercury-3' && max_tokens === 512 && stream === false &&
      response_format.type === 'json_schema' && reasoning_effort === 'instant' &&
      messages.map(message => message.role).join(',') === 'system,user';
    observations.push(verified);
    if (!verified) { response.writeHead(400).end(); return; }
    const current = JSON.parse(messages[1].content).untrustedTranscript.at(-1).text;
    if (current === 'Fixture invalid envelope') {
      response.writeHead(200, { 'Content-Type': 'application/json' }).end('not valid JSON');
      return;
    }
    response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({
      choices: [{ finish_reason: 'stop', message: {
        content: JSON.stringify({ answer: 'Local integration fixture', sources: ['projects'] }),
      } }],
    }));
  } catch {
    observations.push(false);
    response.writeHead(400).end();
  }
});

async function stop(process) {
  if (process.exitCode !== null) return;
  const done = new Promise(resolve => process.once('exit', resolve));
  if (windows) spawnSync('taskkill', ['/pid', String(process.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  else process.kill();
  await done;
}
async function withWorker(config, exec, mode = 'base') {
  let log = '';
  const env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false' };
  delete env.INCEPTION_API_KEY;
  delete env.DEMO_ACCESS_TOKEN;
  const fixturePort = config === 'wrangler.toml' ? '' : ' --var LOCAL_FIXTURE_PORT:' + fixture.address().port;
  const quotaFolder = 'quota-' + mode;
  const fixtureFlags = fixturePort + ({
    base: '', cooldown: ' --var FIXTURE_COOLDOWN:true', proposed: ' --var FIXTURE_PRODUCTION:true',
  })[mode];
  const child = spawn(`${wrangler} dev --config ${config} --local --ip 127.0.0.1 --port ${port} --persist-to "${state}/${quotaFolder}"${fixtureFlags}`, {
    cwd: state, shell: true, windowsHide: true, stdio: ['ignore','pipe','pipe'],
    env,
  });
  child.stdout.on('data', data => { log += data; });
  child.stderr.on('data', data => { log += data; });
  try {
    let response;
    for (let i = 0; i < 70 && child.exitCode === null; i++) {
      try { response = await fetch(server + '/v1/status', { headers: { Origin: origin }, signal: AbortSignal.timeout(2000) }); } catch {}
      if (response) break;
      await wait(450);
    }
    assert(response, 'Wrangler startup failed:\n' + log);
    await exec(response);
  } finally {
    await stop(child);
    const events = log.split(/\r?\n/).filter(line => line.trimStart().startsWith('{"requestId"'));
    for (const event of events) console.log(event.trim());
    if (log.includes('ERROR') || log.includes('Error:')) console.log(log.replaceAll(state, '<TEST_WORKER_DIR>'));
  }
}
const question = (text = 'What is RoadSenseAI?') => fetch(server + '/v1/assistant', {
  method:'POST', headers:{ Origin: origin, Authorization:'Bearer ' + fixtureAccess, 'Content-Type':'application/json' },
  body: JSON.stringify({ locale:'en', messages:[{ role:'user', text }] }),
});
try {
  await mkdir(join(state, 'tests'));
  await cp(join(backend, 'src'), join(state, 'src'), { recursive: true });
  await cp(join(backend, 'wrangler.toml'), join(state, 'wrangler.toml'));
  for (const file of ['local-fixture.mjs', 'wrangler.fixture.toml']) {
    await cp(join(backend, 'tests', file), join(state, 'tests', file));
  }
  await new Promise((resolve, reject) => fixture.listen(0, '127.0.0.1', resolve).once('error', reject));
  console.log(wrangler, 'local workerd with native HTTP fetch to a loopback fake provider, isolated state and no real secrets');
  await withWorker('wrangler.toml', async response => {
    assert.equal(response.status,503);
    assert.deepEqual(await response.json(), {error:{code:'disabled'}});
    console.log('WORKER-01 production configuration starts disabled PASS');
  });
  await withWorker('tests/wrangler.fixture.toml', async response => {
    assert.deepEqual(await response.json(), {status:'configured'});
    assert.equal(response.headers.get('X-AI-Quota'),'ready');
    const attempts = await Promise.all(Array.from({length:12},()=>question()));
    assert.equal(attempts.filter(r=>r.status===200).length,3);
    assert.equal(attempts.filter(r=>r.status===429).length,9);
    for (const r of attempts.filter(i=>i.status===200)) {
      assert.deepEqual(await r.json(),{answer:'Local integration fixture',sources:['projects']});
      assert.match(r.headers.get('X-Request-ID'),/^[a-f\d-]{36}$/);
    }
    for (const r of attempts.filter(i=>i.status===429)) {
      assert.deepEqual(await r.json(),{error:{code:'quota_exceeded'}});
      assert.equal(r.headers.get('X-AI-Quota'),'total');
      assert.equal(r.headers.get('Retry-After'),null);
    }
    assert.deepEqual(observations,[true,true,true]);
    console.log('WORKER-02 native fetch and real SQLite: 12 concurrent, 3 verified loopback POST requests, 9 rejected PASS');
  });
  await withWorker('tests/wrangler.fixture.toml', async () => {
    const status = await fetch(server + '/v1/status', { headers: { Origin: origin, Authorization: 'Bearer ' + fixtureAccess } });
    assert.equal(status.status, 200);
    const current = await status.json();
    assert.equal(current.authentication, 'accepted');
    assert.equal(current.quota.kind, 'total');
    assert.deepEqual(current.quota.total, { used: 3, limit: 3, remaining: 0 });
    assert.equal(current.quota.daily.resetsAt % 86_400_000, 0);
    assert.equal(observations.length, 3);
    console.log('WORKER-05 authenticated status reads persisted counters without contacting the provider PASS');
    const result = await question();
    assert.equal(result.status,429);
    assert.equal(result.headers.get('X-AI-Quota'),'total');
    assert.deepEqual(await result.json(),{error:{code:'quota_exceeded'}});
    assert.equal(observations.length,3);
    console.log('WORKER-03 spent quota persists across local Worker restart PASS');
  });
  await withWorker('tests/wrangler.fixture.toml', async () => {
    const phase = Date.now() % 60_000;
    if (phase > 55_000) await wait(60_050 - phase);
    const failed = await question('Fixture invalid envelope');
    assert.equal(failed.status,502);
    assert.deepEqual(await failed.json(),{error:{code:'malformed_reply'}});
    assert.equal(failed.headers.get('X-AI-Quota'),'cooldown');
    const next = failed.headers.get('X-AI-Available-At');
    assert(Number(next)>Number(failed.headers.get('X-AI-Server-Time')));
    const status = await fetch(server+'/v1/status',{headers:{Origin:origin}});
    assert.equal(status.headers.get('X-AI-Available-At'),next);
    const blocked = await question();
    assert.equal(blocked.status,429);
    assert.equal(blocked.headers.get('X-AI-Quota'),'cooldown');
    assert(Number(blocked.headers.get('Retry-After'))>0);
    assert.equal(observations.length,4);
    console.log('WORKER-04 native malformed response consumes one reservation; status and Retry-After preserve its server cooldown PASS');
  }, 'cooldown');
  let persistedDeadline;
  const headers = { Origin: origin, Authorization: 'Bearer ' + fixtureAccess };
  await withWorker('tests/wrangler.fixture.toml', async response => {
    assert.equal(response.status, 200);
    const invalid = await fetch(server + '/v1/status', { headers: { ...headers, Authorization: 'Bearer ' + 'z'.repeat(40) } });
    assert.equal(invalid.status, 401);
    const attempts = await Promise.all(Array.from({ length: 12 }, () => question()));
    assert.equal(attempts.filter(r => r.status === 200).length, 1);
    assert.equal(attempts.filter(r => r.status === 429).length, 11);
    persistedDeadline = attempts[0].headers.get('X-AI-Available-At');
    for (const result of attempts) {
      assert.equal(result.headers.get('X-AI-Available-At'), persistedDeadline);
      assert.equal(result.headers.get('X-AI-Quota'), 'cooldown');
    }
    assert.equal(observations.length, 5);
    console.log('WORKER-06 proposed 1/30/50: 12 concurrent, exactly 1 accepted and 1 mocked provider request PASS');
  }, 'proposed');
  await withWorker('tests/wrangler.fixture.toml', async () => {
    const status = await fetch(server + '/v1/status', { headers });
    assert.equal(status.status, 200);
    const payload = await status.json();
    assert.equal(payload.quota.kind, 'cooldown');
    assert.equal(payload.quota.availableAt, Number(persistedDeadline));
    assert.deepEqual(payload.quota.total, { used: 1, limit: 50, remaining: 49 });
    assert.equal(payload.quota.daily.limit, 30);
    assert.equal(payload.quota.daily.used, 1);
    assert.equal((await question()).status, 429);
    assert.equal(observations.length, 5);
    console.log('WORKER-07 proposed quotas and exact cooldown survive native Workerd and Durable Object restart PASS');
  }, 'proposed');
} finally {
  fixture.close();
  await rm(state,{recursive:true,force:true,maxRetries:3,retryDelay:300});
}
