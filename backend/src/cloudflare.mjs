import { DurableObject } from 'cloudflare:workers';
import worker from './worker.mjs';
import { QuotaStore } from './quota.mjs';

export class DemoQuota extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.quota = new QuotaStore(ctx.storage);
  }

  fetch(request) {
    return this.quota.fetch(request);
  }
}

export default worker;
