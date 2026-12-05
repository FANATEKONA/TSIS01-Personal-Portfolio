import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
const { chromium } = createRequire(import.meta.url)(process.env.TSIS_PLAYWRIGHT_DIR);
const out = process.argv[2];
const origin = 'http://127.0.0.1:4176';
const args = ['-m','http.server','4176','--bind','127.0.0.1','--directory','site'];
if (process.platform === 'win32') args.unshift('-3');
const server = process.env.TSIS_REUSE_PREVIEW === '1' ? { exitCode: null, kill() {} } :
  spawn(process.platform === 'win32' ? 'py' : 'python3', args, { stdio: 'ignore', windowsHide: true });
await mkdir(out,{recursive:true});
const results=[];
let browser;
async function check(id,fn) {
  try { const detail=await fn(); results.push({id,status:'PASS',detail}); console.log(id,'PASS'); }
  catch(error) { results.push({id,status:'FAIL',error:String(error)}); console.log(id,'FAIL',String(error)); }
}
const routeFor = locale => '/' + locale + '/ai-terminal/';
const entry = page=>page.locator('[data-entry]');
const log = page=>page.locator('[data-log]');
const feedback=page=>page.locator('[data-feedback]');
const controls = page=>page.locator('[data-terminal]');
const send=async (page,value)=>{ await entry(page).fill(value); await entry(page).press('Enter'); };
async function open(page, locale='en') {
  const response=await page.goto(origin+routeFor(locale));
  assert.equal(response.status(),200);
  await controls(page).waitFor();
}
const getSize=page=>page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,dpr:devicePixelRatio}));
async function mock(page, handle) {
  const requests=[];
  await page.route('http://127.0.0.1:8787/**',async route=>{
    const request=route.request();
    if(request.method()==='POST') requests.push({body:request.postDataJSON(), auth:!!request.headers().authorization});
    try {
      const {status=200,json,delay=0,headers={}}=await handle(request,requests.length);
      if(delay) await wait(delay);
      await route.fulfill({status,json,headers:{'Access-Control-Allow-Origin':origin,
        'Access-Control-Expose-Headers':'X-AI-Quota, X-AI-Available-At, X-AI-Server-Time, Retry-After', ...headers}});
    } catch (error) {
      if (!/closed|disposed|abort/i.test(String(error))) throw error;
    }
  });
  return requests;
}
const reply=(answer='[MOCKED] RoadSenseAI is in development.',sources=['projects'])=>({json:{answer,sources}});
const quotaHeaders=(now, kind='ready', until=0)=> ({
  'X-AI-Quota':kind,'X-AI-Available-At':String(until),'X-AI-Server-Time':String(now),
});
const quotaLabel=page=>page.locator('[data-quota-text]');
const waitText=(page, selector, value)=>page.waitForFunction(({selector,value})=>
  document.querySelector(selector).textContent.includes(value),{selector,value});
async function mockBadge(page) {
  await page.evaluate(()=>{
    const node=document.createElement('p');
    node.textContent='MOCKED PROVIDER · LOCAL BROWSER TEST';
    node.style.cssText='margin-bottom:12px;color:#fdd196;font:700 14px monospace';
    document.querySelector('.terminal-heading').append(node);
  });
}
async function screenshot(page,name) { await page.screenshot({path:join(out,name+'.png'),fullPage:true,animations:'disabled'}); }
async function capture(page) {
  const directory=join(out,'Sequence_Frames');
  await mkdir(directory,{recursive:true});
  const client=await page.context().newCDPSession(page);
  const frames=[];
  const writes=[];
  client.on('Page.screencastFrame',event=>{
    const file=String(frames.length).padStart(4,'0')+'.jpg';
    frames.push({ file, seconds:event.metadata.timestamp });
    writes.push(writeFile(join(directory,file),Buffer.from(event.data,'base64')));
    client.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  });
  await client.send('Page.startScreencast',{format:'jpeg',quality:83,maxWidth:1280,maxHeight:980});
  return async()=>{
    await client.send('Page.stopScreencast');
    await Promise.all(writes);
    await writeFile(join(directory,'Frames.json'),JSON.stringify(frames,null,2)+'\n');
  };
}
try {
  let ready=false;
  for(let i=0;i<30;i++) {
    try { ready=(await fetch(origin+'/en/ai-terminal/',{signal:AbortSignal.timeout(500)})).ok; } catch {}
    if(ready) break;
    await wait(250);
  }
  assert(ready && server.exitCode===null,'Local static server did not start on port 4176');
  browser=await chromium.launch({channel:'msedge'});
  await check('AT-B01 homepage entry, three locales and JavaScript-free access',async()=>{
    for(const locale of ['en','ru','kk']) {
      const page=await browser.newPage({javaScriptEnabled:false});
      await page.goto(origin+'/'+locale+'/');
      await page.locator('.hero-destinations a[href="ai-terminal/"]').click();
      assert.equal(new URL(page.url()).pathname,routeFor(locale));
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
      assert(await page.locator('[data-fallback]').isVisible());
      assert(await controls(page).isHidden());
      await page.getByRole('link',{name:'English',exact:true}).click();
      assert.equal(new URL(page.url()).pathname,routeFor('en'));
      await page.close();
    }
  });
  await check('AT-B02 welcome, validation, local help and clear, history and no generation calls',async()=>{
    const page=await browser.newPage({viewport:{width:1360,height:920}});
    let calls=0;
    await page.route('http://127.0.0.1:8787/**', r=>{if(r.request().method()==='POST')calls++;return r.abort();});
    await open(page);
    await screenshot(page,'01_Welcome');
    await send(page,' ');
    assert.match(await feedback(page).textContent(),/Enter a question/);
    await send(page,'a'.repeat(1001));
    assert.match(await feedback(page).textContent(),/1,000/);
    await page.locator('[data-command="help"]').click();
    assert.match(await log(page).textContent(),/Local command/);
    assert.match(await log(page).textContent(),/about/);
    await send(page,'about');
    assert.match(await log(page).textContent(),/KBTU/);
    await screenshot(page,'02_Local_Commands');
    await entry(page).press('ArrowUp');
    assert.equal(await entry(page).inputValue(),'about');
    await entry(page).press('ArrowDown');
    assert.equal(await entry(page).inputValue(),'');
    await page.locator('[data-command="clear"]').click();
    assert.equal(await log(page).locator('li').count(),0);
    assert(await page.locator('[data-empty]').isVisible());
    assert.equal(calls,0);
    await page.close();
  });
  await check('AT-B03 status, markup safety, follow-up, cancellation-safe locale switch, no credential storage',async()=>{
    const page=await browser.newPage({viewport:{width:1360,height:920}});
    let statuses=0;
    const requests=await mock(page,request=>{
      if(request.url().endsWith('/status')) { statuses++;return {json:{status:'configured'}}; }
      return reply('[MOCKED] <b>RoadSenseAI</b> is a vehicle classification project.');
    });
    await open(page);
    await page.locator('[data-command="status"]').click();
    await log(page).getByText(/Backend configured/).waitFor();
    assert(statuses>=1);
    assert.equal(requests.length,0);
    await mockBadge(page);
    await page.locator('[data-access-panel] summary').click();
    await page.locator('[data-access]').fill('browser-fixture-'+'k'.repeat(24));
    await page.locator('[data-access-panel] summary').click();
    await send(page,'What about <b>RoadSenseAI</b>?');
    await log(page).getByText(/is a vehicle classification project/).waitFor();
    assert.equal(await log(page).locator('b').count(),0);
    assert.equal(requests[0].body.locale,'en');
    assert.equal(requests[0].auth,true);
    await send(page,'Which technologies does it use?');
    await log(page).locator('.terminal-line-assistant').last().waitFor();
    await page.waitForFunction(()=>document.querySelectorAll('.terminal-line-assistant').length===2);
    assert.equal(requests[1].body.messages.length,3);
    assert.equal(requests[1].body.messages[1].role,'assistant');
    await screenshot(page,'03_MOCK_Conversation');
    await page.getByRole('link',{name:'Русский',exact:true}).click();
    await controls(page).waitFor();
    assert.equal(await log(page).locator('.terminal-line-assistant').count(),2);
    assert.equal(requests.length,2);
    assert.equal(await page.locator('[data-access]').inputValue(),'');
    const saved=await page.evaluate(()=>sessionStorage.getItem('portfolio.ai-terminal.v1'));
    assert(!saved.includes('browser-fixture'));
    assert.equal(await page.locator('html').getAttribute('lang'),'ru');
    await page.close();
  });
  await check('AT-B04 loading, one effective request, error, manual retry, cancel and Shift+Enter',async()=>{
    const page=await browser.newPage({viewport:{width:1360,height:920}});
    const requests=await mock(page,(_request,count)=>{
      if (count===1) return {status:502,json:{error:{code:'upstream_error'}},delay:850};
      if (count===3) return {...reply(),delay:1600};
      return reply();
    });
    await open(page);
    await mockBadge(page);
    await entry(page).fill('RoadSenseAI');
    await entry(page).press('Shift+Enter');
    await entry(page).press('End');
    await entry(page).type('technologies');
    await entry(page).press('Enter');
    await page.locator('[data-cancel]').waitFor();
    assert.match(await feedback(page).textContent(),/Waiting/);
    await entry(page).fill('duplicate');
    await entry(page).press('Enter');
    assert(await page.locator('[data-submit]').isDisabled());
    await screenshot(page,'04_MOCK_Loading');
    await page.locator('[data-retry]').waitFor();
    assert.equal(requests.length,1);
    assert.match(requests[0].body.messages[0].text,/RoadSenseAI\ntechnologies/);
    assert.match(await feedback(page).textContent(),/could not complete/);
    await screenshot(page,'05_MOCK_Error');
    await page.locator('[data-retry]').click();
    await log(page).getByText(/MOCKED.*in development/).waitFor();
    assert.equal(requests[1].body.messages[0].text,requests[0].body.messages[0].text);
    const cancelledRequest=page.waitForRequest(r=>r.method()==='POST' && r.url().endsWith('/v1/assistant'));
    await send(page,'Cancel this example');
    await page.locator('[data-cancel]').waitFor();
    await cancelledRequest;
    await page.locator('[data-cancel]').click();
    await page.waitForFunction(()=>document.querySelector('[data-feedback]').textContent.includes('cancelled'));
    await wait(1700);
    assert.equal(await log(page).locator('.terminal-line-assistant').count(),1);
    assert.equal(requests.length,3);
    await page.close();
  });
  await check('AT-B05 all 18 locale-width pairs, visible focus and reduced motion',async()=>{
    const items=[];
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const width of [320,360,390,768,1024,1440]) {
      await page.setViewportSize({width,height:820});
      for(const locale of ['kk','ru','en']) {
        await open(page,locale);
        const size=await getSize(page);
        assert.equal(size.width,size.scroll,JSON.stringify({locale,width,size}));
        await entry(page).focus();
        const style=await page.locator('.terminal-prompt').evaluate(el=>({
          motion:getComputedStyle(el,'::after').animationName,
          focus:getComputedStyle(document.activeElement).outlineStyle,
        }));
        assert.equal(style.motion,'none');
        assert.notEqual(style.focus,'none');
        items.push({locale,width,size});
      }
    }
    await page.setViewportSize({width:390,height:820});
    await open(page,'kk');
    await screenshot(page,'06_Mobile_Kazakh');
    await page.close();
    return items;
  });
  await check('AT-B06 native Edge zoom at 200% across three locales',async()=>{
    const ctx=await chromium.launchPersistentContext(await mkdtemp(join(tmpdir(),'terminal-zoom-')),{
      channel:'msedge',viewport:null,locale:'en-US',args:['--window-size=1280,960','--force-device-scale-factor=1','--lang=en-US'],
    });
    try{
      const settings=ctx.pages()[0];
      await settings.goto('edge://settings/appearance',{waitUntil:'domcontentloaded'});
      await settings.locator('fluent-menu-button[aria-label="Page zoom 100%"]').click();
      await settings.getByRole('menuitemradio',{name:'200%',exact:true}).click();
      await settings.locator('fluent-menu-button[aria-label="Page zoom 200%"]').waitFor();
      const items=[];
      for(const locale of ['en','ru','kk']){
        const p=await ctx.newPage();
        await open(p,locale);
        const size=await getSize(p);
        assert.equal(size.dpr,2);
        assert.equal(size.width,size.scroll);
        await entry(p).focus();
        assert(await entry(p).isVisible());
        items.push({locale,size});
        await p.close();
      }
      return items;
    } finally { await ctx.close(); }
  });
  await check('AT-B07 frontend reports missing configuration and localized failure',async()=>{
    const page=await browser.newPage();
    let posts=0;
    page.on('request', request=>{ if(request.method()==='POST') posts++; });
    await page.route('**/assets/js/terminal/config.js',route=>route.fulfill({body:"export const workerOrigin='invalid';",contentType:'text/javascript'}));
    await open(page,'ru');
    await send(page,'Расскажи о проектах');
    assert.match(await page.locator('[data-quota-text]').innerText(),/Сервер AI недоступен или требует настройки/);
    assert(await page.locator('[data-submit]').isDisabled());
    assert(await page.locator('[data-quota-progress]').isHidden());
    assert.equal(await entry(page).inputValue(),'Расскажи о проектах');
    assert.equal(posts,0);
    await page.close();
  });
  await check('AT-B08 switching while a reply is pending never resends and inactive history expires',async()=>{
    const page=await browser.newPage();
    const requests=await mock(page,()=>({...reply(),delay:900}));
    await page.clock.install();
    await open(page);
    const posted=page.waitForRequest(r=>r.method()==='POST' && r.url().endsWith('/v1/assistant'));
    await send(page,'Pending question');
    await posted;
    await page.getByRole('link',{name:'Қазақша',exact:true}).click();
    await controls(page).waitFor();
    await wait(1050);
    assert.equal(requests.length,1);
    assert.equal(await log(page).locator('.terminal-line-user').count(),1);
    assert.equal(await log(page).locator('.terminal-line-assistant').count(),0);
    await page.clock.fastForward(31*60*1000);
    assert(await page.locator('[data-empty]').isVisible());
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('portfolio.ai-terminal.v1')),null);
    await page.close();
  });
  await check('AT-B09 server countdown, reload, locale, follow-up and failed turn retried once',async()=>{
    const page=await browser.newPage({viewport:{width:1360,height:960}});
    await page.clock.install({time:new Date('2026-12-03T09:00:17Z')});
    let now=Date.parse('2026-12-03T09:00:17Z');
    let available=0;
    const requests=await mock(page,(request,count)=>{
      if(request.method()==='GET'){
        return {json:{status:'configured'},headers:available>now?
          quotaHeaders(now,'cooldown',available):quotaHeaders(now)};
      }
      available=now+(count===1?43000:31000);
      const headers=quotaHeaders(now,'cooldown',available);
      return count===2?{status:502,json:{error:{code:'malformed_reply'}},headers}:
        {...reply(count===1?'[MOCKED] RoadSenseAI is a vehicle classification project.':'[MOCKED] The stack includes Python, PyTorch, YOLO and OpenCV.'),headers};
    });
    const stop=await capture(page);
    try {
      await open(page);
      await mockBadge(page);
      await waitText(page,'[data-quota-text]','Ready for your next question');
      await screenshot(page,'09_MOCK_Ready_English');
      await wait(1300);
      await send(page,'What is RoadSenseAI?');
      await waitText(page,'[data-quota-text]','Next request in: 00:');
      assert.match(await quotaLabel(page).textContent(),/00:4[0-3]/);
      assert(await page.locator('[data-quota-progress]').isVisible());
      await screenshot(page,'10_MOCK_Cooldown_English');
      await wait(1500);
      const announcement=await page.locator('[data-quota-live]').textContent();
      assert(!/\d/.test(announcement));
      await entry(page).fill('Which technologies does it use?');
      assert(await page.locator('[data-submit]').isDisabled());
      await page.locator('[data-command="help"]').click();
      assert.equal(await entry(page).inputValue(),'Which technologies does it use?');
      await entry(page).press('Enter');
      assert.equal(requests.length,1);
      now+=9000;
      await page.clock.fastForward(9000);
      assert.equal(await page.locator('[data-quota-live]').textContent(),announcement);
      assert(await page.locator('[data-quota-progress]').evaluate(el=>el.value<el.max));
      await page.reload();
      await mockBadge(page);
      await waitText(page,'[data-quota-text]','Next request in: 00:');
      assert.match(await quotaLabel(page).textContent(),/00:3[0-4]/);
      await page.getByRole('link',{name:'Русский',exact:true}).click();
      await mockBadge(page);
      await waitText(page,'[data-quota-text]','До следующего запроса:');
      assert.equal(await log(page).locator('.terminal-line-assistant').count(),1);
      await screenshot(page,'11_MOCK_Cooldown_Russian');
      await wait(1350);
      now+=35000;
      await page.clock.fastForward(35000);
      await waitText(page,'[data-quota-text]','Можно задать вопрос');
      await wait(950);
      assert.equal(requests.length,1);
      await send(page,'Какие технологии там используются?');
      await waitText(page,'[data-quota-text]','До следующего запроса:');
      await waitText(page,'[data-feedback]','неверном формате');
      assert.equal(requests[1].body.messages.length,3);
      assert.match(requests[1].body.messages[1].text,/vehicle classification/);
      assert(await page.locator('[data-retry]').isDisabled());
      await wait(1600);
      now+=32000;
      await page.clock.fastForward(32000);
      await waitText(page,'[data-quota-text]','Можно задать вопрос');
      await wait(1000);
      assert.equal(requests.length,2);
      await page.locator('[data-retry]').click();
      await log(page).getByText(/includes Python, PyTorch/).waitFor();
      assert.equal(requests.length,3);
      assert.deepEqual(requests[1].body,requests[2].body);
      assert.equal(await log(page).getByText('Какие технологии там используются?',{exact:true}).count(),1);
      await wait(2100);
    } finally {
      await stop();
      await page.close();
    }
  });
  await check('AT-B10 daily and total quotas, different locales and visibility re-synchronization',async()=>{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await page.clock.install({time:new Date('2026-12-03T23:59:50Z')});
    let now=Date.parse('2026-12-03T23:59:50Z');
    let kind='daily';
    let reads=0;
    const requests=await mock(page,request=>{
      assert.equal(request.method(),'GET');
      reads++;
      return {json:{status:'configured'},headers:quotaHeaders(now,kind,kind==='daily'?now+10000:0)};
    });
    await open(page,'ru');
    await mockBadge(page);
    await waitText(page,'[data-quota-text]','Дневной лимит исчерпан');
    assert(await page.locator('[data-quota-progress]').isHidden());
    await entry(page).fill('Следующий вопрос');
    assert(await page.locator('[data-submit]').isDisabled());
    await page.locator('[data-command="help"]').click();
    assert.equal(await entry(page).inputValue(),'Следующий вопрос');
    await screenshot(page,'12_MOCK_Daily_Russian_Mobile');
    const previousReads=reads;
    now+=11000;
    kind='total';
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    await waitText(page,'[data-quota-text]','Лимит демонстрации исчерпан');
    assert(reads>previousReads);
    await page.getByRole('link',{name:'Қазақша',exact:true}).click();
    await mockBadge(page);
    await waitText(page,'[data-quota-text]','Демо сұрауларының лимиті таусылды');
    assert(await page.locator('[data-quota-progress]').isHidden());
    assert.equal(requests.length,0);
    await screenshot(page,'13_MOCK_Total_Kazakh_Mobile');
    await page.close();
  });
} finally {
  await browser?.close();
  server.kill();
  await writeFile(join(out,'Browser_Results.json'),JSON.stringify(results,null,2)+'\n');
}
console.log({pass:results.filter(item=>item.status==='PASS').length,fail:results.filter(item=>item.status==='FAIL').length});
if(results.some(item=>item.status==='FAIL')) process.exitCode=1;
