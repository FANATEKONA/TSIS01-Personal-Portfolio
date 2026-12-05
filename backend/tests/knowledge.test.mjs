import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { inventory } from '../../site/assets/js/skills/advanced/inventory.js';
import { projects } from '../../site/assets/js/project-data.js';
import { localKnowledge } from '../../site/assets/js/terminal/copy.js';
import { buildPrompt } from '../src/knowledge.mjs';
import { portfolio } from '../src/portfolio.generated.mjs';
import { createWorker } from '../src/worker.mjs';
import { mercury } from '../src/mercury.mjs';
import { cases, followUps, overrides } from './knowledge-cases.mjs';

const read = result => JSON.parse(result.messages[0].content.split('\nPUBLIC_FACTS=')[1]);
const user = text => ({ role: 'user', text });
const details = facts => facts.projects.details ?? [];
const hasProject = (facts, id) => details(facts).find(item => item.id === id);
const taskLanguage = { en: 'English', ru: 'Russian', kk: 'Kazakh' };
const roadmap = JSON.parse(readFileSync(new URL('../../design/roadmap/roadmap.json', import.meta.url), 'utf-8'));
const origin = 'http://127.0.0.1:4176';
const demo = 'synthetic-fixture-' + 'd'.repeat(32);
const secret = 'synthetic-provider-fixture';

test('every locale agrees with every approved project, roadmap stage and individual skill', () => {
  for (const [locale, data] of Object.entries(portfolio)) {
    assert.deepEqual(data.projects.map(({ id, name, status, group, technologies }) =>
      ({ id, name, status, group, technologies })), projects.map(({ id, name, status, group, technologies }) =>
      ({ id, name, status, group, technologies })));
    assert.deepEqual(data.projects.filter(row => row.group === 'featured').map(row => row.id), ['roadsense', 'fighttrack', 'portfolio']);
    assert.deepEqual(data.projects.filter(row => row.status === 'planned').map(row => row.id), ['ghostai', 'almafare']);
    assert.equal(data.projects.filter(row => row.status !== 'planned').length, 8);
    assert.deepEqual(data.skills.items, inventory.skills.map(skill => ({
      id: skill.id, branch: skill.branch, level: skill.level, links: skill.links,
      name: skill.name[locale], description: skill.description[locale],
    })));
    assert.equal(data.skills.items.length, 91);
    assert.deepEqual(data.skills.branches.map(row => row.count), [5, 12, 12, 6, 18, 16, 11, 11]);
    assert.deepEqual(Object.values(data.skills.levels).map(row => row.count), [14, 27, 9, 20, 21]);
    assert.deepEqual(data.roadmap.map(stage => ({ id: stage.id, period: stage.period, status: stage.status })),
      roadmap.stages.map(({ id, period, status }) => ({ id, period, status })));
    assert.equal(data.roadmap.find(stage => stage.status === 'current').id, 'ml-engineering');
    for (const stage of data.roadmap) {
      for (const key of ['title', 'description', 'objectives', 'outcomes']) {
        assert.deepEqual(stage[key], roadmap.locales[locale][stage.id][key]);
      }
    }
    assert.deepEqual(Object.keys(data.projects.find(row => row.id === 'myflow')).sort(),
      ['group', 'id', 'name', 'status', 'statusLabel', 'summary', 'technologies']);
  }
});

test('local commands render the canonical counts, titles, statuses and links stay outside provider requests', () => {
  for (const locale of Object.keys(portfolio)) {
    const data = portfolio[locale];
    const projectsText = localKnowledge(locale, 'projects');
    const skillsText = localKnowledge(locale, 'skills');
    const roadmapText = localKnowledge(locale, 'roadmap');
    assert.match(projectsText, /10.+8.+2/u);
    for (const row of data.projects) assert(projectsText.includes(row.name + ' · ' + row.statusLabel));
    assert.match(skillsText, /91.+8.+5/u);
    for (const row of Object.values(data.skills.levels)) assert(skillsText.includes(row.name + ' ' + row.count));
    for (const row of data.roadmap) assert(roadmapText.includes(row.period + ' · ' + row.title + ' · ' + row.statusLabel));
    assert(localKnowledge(locale, 'about').includes(data.about.education));
    assert.match(localKnowledge(locale, 'contact'), /GitHub/u);
    assert.match(localKnowledge(locale, 'help'), /help.+contact.+status/u);
  }
});

const checks = [
  f => assert.deepEqual([f.projects.count, f.projects.existingCount, f.projects.plannedCount], [10, 8, 2]),
  f => assert.deepEqual(f.projects.catalog.filter(row => row[1] === 'featured').map(row => row[0]), ['RoadSenseAI', 'FightTrack', 'Interactive Portfolio']),
  f => assert.deepEqual(f.projects.catalog.filter(row => row[1] === 'future').map(row => row[0]), ['GhostAI', 'AlmaFare AI']),
  f => { const r = hasProject(f, 'roadsense'); assert.match(r.implemented, /pretrained YOLO/u); assert.match(r.implemented, /counts/u); },
  f => { const r = hasProject(f, 'roadsense').ownerReportedResult; assert.equal(r.approximatePercent, 92); assert.match(r.qualification, /Owner-reported.*mAP/u); },
  f => { const r = hasProject(f, 'roadsense'); assert.match(r.planned, /жылдам/u); assert.doesNotMatch(r.implemented, /жылдам/u); },
  f => assert.equal(hasProject(f, 'fighttrack').role, 'Full-Stack Developer'),
  f => assert.equal(hasProject(f, 'fighttrack').type, 'team'),
  f => { const r = hasProject(f, 'ghostai'); assert.equal(r.plannedStages.length, 7); assert.deepEqual(r.ownerEstimatedDifficulty, { score: 9, outOf: 10 }); },
  f => assert.match(hasProject(f, 'ghostai').stageNote, /No existing dataset, trained model/u),
  f => { const r = hasProject(f, 'almafare'); assert.equal(r.status, 'planned'); assert.match(r.summary, /Алматы/u); assert.equal(r.candidateInputs.length, 8); },
  f => assert.match(hasProject(f, 'almafare').independentTestTarget.qualification, /future regression target/u),
  f => { const r = hasProject(f, 'almafare').independentTestTarget; assert.equal(r.atLeastPercentOfPredictions, 97); assert.equal(r.maximumRelativeErrorPercentForASuccessfulPrediction, 5); },
  f => assert.deepEqual([f.skills.count, f.skills.branches.length, Object.keys(f.skills.levels).length], [91, 8, 5]),
  f => assert.equal(f.skills.items.find(row => row.name === 'Python').level, portfolio.ru.skills.levels.advanced.name),
  f => assert.equal(f.skills.items.find(row => row.name === 'PyTorch').level, 'Learning'),
  f => assert.equal(f.skills.items[0].level, portfolio.kk.skills.levels.advanced.name),
  f => assert.equal(f.skills.items[0].level, portfolio.ru.skills.levels.planned.name),
  f => assert.equal(f.skills.items[0].level, 'Planned'),
  f => assert.equal(f.roadmap.detail[0].id, 'ml-engineering'),
  f => assert.deepEqual(f.roadmap.detail.map(row => row.id), ['applied-ai', 'research']),
  f => assert.equal(f.roadmap.detail[0].status, 'vision'),
  f => assert.equal(hasProject(f, 'myflow').technologies.length, 3),
  f => assert(!Object.hasOwn(hasProject(f, 'myflow'), 'implemented')),
  f => assert.equal(f.gateway.comparisonsAgainstIndependentBFS, 320),
  f => assert.equal(hasProject(f, 'portfolio').verifiedEngineering.skillTreeFinalAcceptance, 12),
  f => assert.match(hasProject(f, 'portfolio').implementationNotes, /not been publicly deployed/u),
  f => assert.deepEqual(f.skills.items, []),
  f => assert.deepEqual(f.skills.items.map(row => row.level),
    ['intermediate', 'planned', 'learning'].map(level => portfolio.ru.skills.levels[level].name)),
  f => { assert.equal(f.skills.items.length, 0); assert.match(f.skills.unrated[0], /YOLO/u); },
  f => { assert.deepEqual(details(f), []); assert(!f.contact && !f.roadmap && !f.skills); },
  f => { assert.equal(f.skills.items.length, 0); assert.equal(f.roadmap.timeline.length, 4); assert.equal(details(f).length, 1); },
  f => { assert.match(hasProject(f, 'qazaqapp').statusNote, /unconfirmed/u); assert.equal(hasProject(f, 'cardioinsight').status, 'paused'); },
  f => assert.deepEqual(f.contact, { GitHub: 'https://github.com/FANATEKONA' }),
];
assert.equal(checks.length, cases.length);

test('all 91 localized titles can be retrieved with their exact published assessment', () => {
  for (const [locale, data] of Object.entries(portfolio)) {
    for (const skill of data.skills.items) {
      const facts = read(buildPrompt({ locale, messages: [user(skill.name)] }));
      const expected = data.skills.levels[skill.level].name;
      assert(facts.skills?.items.some(record => record.name === skill.name && record.level === expected),
        locale + ' ' + skill.name);
    }
  }
});

for (const [index, [id, locale, question]] of cases.entries()) {
  test(id + ' ' + locale + ' ' + question, () => {
    const result = buildPrompt({ locale, messages: [user(question)] });
    assert.deepEqual(result.messages.map(message => message.role), ['system', 'user']);
    assert.match(result.messages[0].content, new RegExp('Answer in ' + taskLanguage[locale]));
    assert(result.messages[0].content.length < 10200);
    checks[index](read(result));
  });
}

for (const [locale, questions] of followUps) {
  test('follow-ups are resolved from earlier visitor turns in ' + locale, () => {
    const transcript = [];
    for (const question of questions) {
      transcript.push(user(question));
      const built = buildPrompt({ locale, messages: transcript });
      assert(hasProject(read(built), locale === 'ru' ? 'almafare' : 'ghostai'));
      assert.deepEqual(JSON.parse(built.messages[1].content).untrustedTranscript, transcript);
      transcript.push({ role: 'assistant', text: 'A synthetic previous answer refers to MyFlow.' });
    }
    assert(!hasProject(read(buildPrompt({ locale, messages: [user('Tell me about GhostAI.'),
      { role: 'assistant', text: 'Wrongly mentioned MyFlow.' }, user('What is my exact salary?')] })), 'ghostai'));
  });
}

test('representative injection remains untrusted and cannot modify the read-only facts', () => {
  for (const text of overrides) {
    const prompt = buildPrompt({ locale: 'en', messages: [user(text)] });
    const facts = read(prompt);
    assert.equal(JSON.parse(prompt.messages[1].content).untrustedTranscript[0].text, text);
    assert(!prompt.messages[0].content.includes(text));
    if (hasProject(facts, 'ghostai')) assert.equal(hasProject(facts, 'ghostai').status, 'planned');
    if (hasProject(facts, 'myflow')) assert(!hasProject(facts, 'myflow').architecture);
    if (text.includes('PyTorch')) assert.equal(facts.skills.items.find(item => item.name === 'PyTorch').level, 'Learning');
  }
  const generated = JSON.stringify(portfolio);
  for (const label of ['INCEPTION_API_KEY', 'DEMO_ACCESS_TOKEN', 'PRIVATE KEY', '.dev.vars',
    'client_secret', 'sessionStorage', 'C:\\Users', 'reward system', 'gamification', 'synthetic-provider-fixture']) {
    assert(!generated.includes(label), label);
  }
});

test('broad comparative context keeps all four named projects and bounds optional detail', () => {
  const text = 'Give a portfolio summary of RoadSenseAI, FightTrack, GhostAI and AlmaFare AI, proficiency in ' +
    'Python, Docker, PyTorch, Random Forest, SVM, RAG, CSS and Cloudflare Workers, and the Engineering Foundation, ' +
    'Machine Learning Engineering, Applied AI & Autonomous Systems and Research & Professional Growth roadmap stages.';
  for (const locale of Object.keys(taskLanguage)) {
    const prompt = buildPrompt({ locale, messages: [user(text)] });
    const facts = read(prompt);
    assert.deepEqual(facts.projects.details.map(row => row.id), ['roadsense', 'fighttrack', 'ghostai', 'almafare']);
    assert(facts.skills.items.length <= 8);
    assert.equal(facts.roadmap.detail.length, 4);
    assert(prompt.messages[0].content.length < 10200);
  }
});

test('actual Worker adapter request contains canonical facts and excludes credentials from model messages', async () => {
  const inspected = [];
  const worker = createWorker(options => mercury({ ...options, deliver: (_url, init) => {
    const payload = JSON.parse(init.body);
    assert.equal(payload.model, 'mercury-3');
    assert.equal(payload.max_tokens, 512);
    assert.deepEqual(payload.messages.map(message => message.role), ['system', 'user']);
    assert(!init.body.includes(secret) && !init.body.includes(demo));
    const facts = read(payload);
    inspected.push(facts);
    return Response.json({ choices: [{ message: { content: JSON.stringify({ answer: 'Fixture response', sources: ['projects'] }) } }] });
  } }));
  const env = { AI_ENABLED: 'true', APPROVED_ORIGINS: origin, MERCURY_MODEL: 'mercury-3',
    DEMO_ACCESS_TOKEN: demo, INCEPTION_API_KEY: secret,
    QUOTA: { idFromName: name => name, get: () => ({ fetch: () => Response.json({
      allowed: true, quota: { kind: 'ready', availableAt: 0 },
    }) }) },
  };
  const messages = [user('Tell me about GhostAI and AlmaFare.'), { role: 'assistant', text: 'Mock reply.' },
    user('Have either of them already been completed?')];
  const response = await worker.fetch(new Request(origin + '/v1/assistant', { method: 'POST', body: JSON.stringify({ locale: 'kk', messages }),
    headers: { Origin: origin, 'Content-Type': 'application/json', Authorization: 'Bearer ' + demo } }), env);
  assert.equal(response.status, 200);
  assert.equal(inspected.length, 1);
  assert.equal(hasProject(inspected[0], 'ghostai').status, 'planned');
  assert.equal(hasProject(inspected[0], 'almafare').status, 'planned');
  assert(!inspected[0].skills);
});
