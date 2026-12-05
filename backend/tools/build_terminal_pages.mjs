import { writeFile, readFile } from 'node:fs/promises';
import { labels } from '../../site/assets/js/terminal/copy.js';

const names = { kk: 'Қазақша', ru: 'Русский', en: 'English' };
const privacy = {
  en: 'AI Terminal sends live questions and recent conversation turns to Inception Labs through Cloudflare. The application does not log question or answer text. Conversation history is stored in this tab via sessionStorage and expires after 30 minutes of inactivity or can be cleared from the terminal. The demo code stays in page memory. Avoid sensitive personal information. Inception Labs applies its own data-retention terms.',
  ru: 'AI Terminal отправляет вопросы и недавние сообщения в Inception Labs через Cloudflare. Приложение не записывает текст вопросов и ответов в журналы. История хранится в sessionStorage текущей вкладки, истекает через 30 минут без новых сообщений и доступна для удаления в терминале. Код демо остаётся в памяти страницы. Не вводите конфиденциальные данные. Inception Labs применяет собственные условия хранения данных.',
  kk: 'AI Terminal сұрақтар мен соңғы хабарларды Cloudflare арқылы Inception Labs қызметіне жібереді. Қолданба сұрақтар мен жауаптардың мәтінін журналға жазбайды. Әңгіме осы қойындыдағы sessionStorage жадында сақталады, 30 минут әрекет болмаса мерзімі аяқталады және оны терминалдан өшіруге болады. Демо коды тек бет жадында қалады. Құпия деректерді енгізбеңіз. Inception Labs деректерді өз шарттарына сай сақтайды.',
};
const policy = { en: 'Inception Labs privacy policy', ru: 'Политика Inception Labs', kk: 'Inception Labs құпиялық саясаты' };
const escape = input => input.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const check = process.argv.includes('--check');
const integrate = process.argv.includes('--integrate');

for (const [locale, value] of Object.entries(labels)) {
  const t = Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === 'string').map(([k,v]) => [k,escape(v)]));
  const html = `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src https: http://127.0.0.1:8787; base-uri 'none'; form-action 'none'; object-src 'none'">
  <title>AI Terminal · Yelgeldi Zhumagali</title>
  <link rel="icon" href="../../favicon.ico">
  <link rel="stylesheet" href="../../assets/css/site.css">
  <link rel="stylesheet" href="../../assets/css/terminal.css">
</head>
<body class="terminal-page">
  <a class="action jump" href="#terminal-main">${t.skip}</a>
  <header class="terminal-site-header">
    <div class="terminal-width terminal-top">
      <a href="../#home">← ${t.back}</a>
      <nav aria-label="${t.languages}"><ul>
${Object.entries(names).map(([key,name]) => `        <li><a href="../../${key}/ai-terminal/" hreflang="${key}" lang="${key}"${key === locale ? ' aria-current="page"' : ''}>${name}</a></li>`).join('\n')}
      </ul></nav>
    </div>
  </header>
  <main class="terminal-width terminal-main" id="terminal-main" tabindex="-1">
    <header class="terminal-heading">
      <h1>${t.title}</h1>
      <p>${t.intro}</p>
    </header>
    <p data-fallback>${t.noJs} <a href="../#projects">${escape(value.links.projects)}</a></p>
    <section class="terminal-window" aria-label="${t.title}" data-terminal hidden>
      <div class="terminal-bar"><span aria-hidden="true">&gt;_</span><span>yelgeldi@portfolio:~</span></div>
      <div class="terminal-transcript">
        <div class="terminal-empty" data-empty>
          <p>${t.welcome}</p>
          <p>${t.example}</p>
        </div>
        <ol class="terminal-log" data-log tabindex="0" role="log" aria-label="${t.log}" aria-relevant="additions"></ol>
      </div>
      <div class="terminal-command-row" role="group" aria-label="${t.quick}">
${['help','projects','skills','roadmap','status','clear'].map(command => `        <button type="button" data-command="${command}">${command}</button>`).join('\n')}
      </div>
      <form class="terminal-form" data-compose>
        <label for="terminal-question">${t.input}</label>
        <div class="terminal-input">
          <span class="terminal-prompt" aria-hidden="true">guest@portfolio:~$</span>
          <textarea id="terminal-question" data-entry rows="2" maxlength="2000" aria-describedby="key-hint" spellcheck="false"></textarea>
          <button type="submit" data-submit>${t.submit}</button>
        </div>
        <p class="terminal-hint" id="key-hint">${t.hint}</p>
        <div class="terminal-quota" data-quota>
          <p data-quota-text aria-hidden="true"></p>
          <progress data-quota-progress aria-hidden="true" max="1" value="0" hidden></progress>
          <p class="terminal-visually-hidden" data-quota-live role="status" aria-atomic="true"></p>
        </div>
      </form>
      <div class="terminal-feedback">
        <p data-feedback role="status" aria-atomic="true"></p>
        <button type="button" data-cancel hidden>${t.cancel}</button>
        <button type="button" data-retry hidden>${t.retry}</button>
      </div>
    </section>
    <aside class="terminal-meta">
      <details data-access-panel hidden>
        <summary>${t.access}</summary>
        <label for="demo-access">${t.accessLabel}</label>
        <input id="demo-access" data-access type="password" maxlength="128" autocomplete="off" aria-describedby="access-hint">
        <p id="access-hint">${t.accessHint}</p>
      </details>
      <p>${t.privacy} <a href="../#privacy">${t.privacyLink}</a></p>
    </aside>
  </main>
  <script type="module" src="../../assets/js/terminal/index.js?v=quota-11-1"></script>
</body>
</html>
`;
  const route = new URL('../../site/' + locale + '/ai-terminal/index.html', import.meta.url);
  if (check) {
    if (html !== (await readFile(route, 'utf-8')).replaceAll('\r\n', '\n')) throw new Error('Stale page: ' + locale);
  } else {
    const { mkdir } = await import('node:fs/promises');
    await mkdir(new URL('.', route), { recursive: true });
    await writeFile(route, html);
  }
  if (integrate) {
    const home = new URL('../../site/' + locale + '/index.html', import.meta.url);
    let html = await readFile(home, 'utf8');
    if (html.includes('href="ai-terminal/"')) throw new Error('Already integrated: ' + locale);
    const nl = html.includes('\r\n') ? '\r\n' : '\n';
    html = html.replace(/(\s+<a class="text-link" href="debug-arena\/">[^<]+<\/a>)/,
      '$1' + nl + '          <a class="text-link" href="ai-terminal/">AI Terminal</a>');
    html = html.replace(/(\s+<small class="privacy-note">[^<]*Debug Arena[^<]*<\/small>)/,
      '$1' + nl + '        <small class="privacy-note">' + escape(privacy[locale]) +
      ' <a href="https://www.inceptionlabs.ai/docs/privacy-policy" rel="external">' + policy[locale] + '</a></small>');
    if (!html.includes(privacy[locale]) || !html.includes('href="ai-terminal/"')) throw new Error('Missing entry or privacy path: ' + locale);
    await writeFile(home, html);
  }
}
console.log('Three localized terminal pages ' + (check ? 'match their source.' : 'generated.'));
