// Local-only entry for exercising native workerd fetch and Durable Object persistence.
import { createWorker } from '../src/worker.mjs';
import { mercury } from '../src/mercury.mjs';
export { DemoQuota } from '../src/cloudflare.mjs';
const fixtureAccess = 'workerd-test-fixture-' + 'x'.repeat(24);
export default {
  fetch(request, env) {
    const port = Number(env.LOCAL_FIXTURE_PORT);
    if (!Number.isInteger(port) || port < 1024 || port > 65535) {
      return Response.json({ error: { code: 'fixture_configuration' } }, { status: 500 });
    }
    const worker = createWorker(options => mercury({
      ...options,
      deliver: (_url, init) => fetch('http://127.0.0.1:' + port + '/v1/chat/completions', init),
    }));
    const proposed = env.FIXTURE_PRODUCTION === 'true';
    return worker.fetch(request, { ...env, AI_ENABLED: 'true', DEMO_ACCESS_TOKEN: fixtureAccess,
      INCEPTION_API_KEY: 'synthetic-fixture-value', MERCURY_MODEL: 'mercury-3', DIAGNOSTICS_ENABLED: 'true',
      QUOTA_TOTAL: proposed ? '50' : '3', QUOTA_PER_DAY: proposed ? '30' : '3',
      QUOTA_PER_MINUTE: proposed || env.FIXTURE_COOLDOWN === 'true' ? '1' : '3' });
  },
};
