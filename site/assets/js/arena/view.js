import { levels, modes, summarize } from './engine.js';
import { recordId } from './storage.js';

export function node(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  element.append(...children.flat().filter(child => child !== null));
  return element;
}

const heading = (text, id = 'arena-step') => node('h2', { id, tabindex: '-1' }, text);
const paragraph = text => node('p', {}, text);
const action = (text, id, primary = false) => node('button',
  { type: 'button', class: primary ? 'action' : 'arena-button', 'data-action': id }, text);
const controls = (...buttons) => node('div', { class: 'arena-actions' }, ...buttons);

function stat(label, value, attrs = {}) {
  return node('div', {}, node('dt', {}, label), node('dd', attrs, String(value)));
}

function recordPanel(text, records) {
  const grid = node('dl', { class: 'arena-records' });
  for (const level of Object.keys(levels)) {
    grid.append(node('div', {}, node('dt', {}, text.difficulties[level]),
      ...modes.map(mode => {
        const value = records[recordId(level, mode)];
        return node('dd', {}, node('span', {}, text.modes[mode]),
          node('strong', {}, value === undefined ? text.empty : String(value)));
      })));
  }
  const clear = action(text.clear, 'clear');
  clear.disabled = Object.keys(records).length === 0;
  return node('section', { class: 'arena-panel', 'aria-labelledby': 'local-records' },
    heading(text.records, 'local-records'), grid, controls(clear));
}

export function welcome(text, records) {
  return node('div', { class: 'arena-welcome' },
    node('section', { class: 'arena-welcome-intro' },
      node('p', { class: 'arena-intro' }, text.intro),
      node('ul', { class: 'arena-types' }, Object.values(text.types).map(type => node('li', {}, type))),
      controls(action(text.start, 'setup', true))),
    recordPanel(text, records));
}

function radio(name, value, label, description, selected) {
  const input = node('input', { type: 'radio', name, value });
  input.checked = selected;
  return node('label', { class: 'arena-choice' }, input, node('span', {},
    node('strong', {}, label), description ? node('small', {}, description) : null));
}

export function setup(text, level, mode) {
  const difficulties = node('fieldset', {}, node('legend', {}, text.difficulty),
    node('div', { class: 'arena-levels' }, Object.keys(levels).map(key =>
      radio('level', key, text.difficulties[key], text.difficultyNotes[key], key === level))));
  const clocks = node('fieldset', {}, node('legend', {}, text.mode),
    node('div', { class: 'arena-modes' }, modes.map(key =>
      radio('mode', key, text.modes[key], key === 'timed' ? levels[level] + ' ' + text.seconds : '', key === mode))));
  return node('div', { class: 'arena-layout' },
    node('section', { class: 'arena-panel' }, heading(text.setup),
      node('form', { 'data-form': 'setup' }, difficulties, clocks,
        controls(node('button', { class: 'action', type: 'submit' }, text.play), action(text.back, 'welcome')))),
    node('aside', { class: 'arena-panel arena-brief' },
      heading(text.briefing, 'arena-brief-title'), paragraph(text.format), paragraph(text.timing),
      node('h3', {}, text.scoring), paragraph(text.scoreRule)));
}

const tokenPattern = /("[^"]*"|'[^']*'|\/\/.*|#.*|--.*|\b(?:const|let|var|async|await|function|return|def|if|elif|else|for|while|in|not|is|null|none|true|false|select|from|where|with|as|join|left|and|on|order|by|desc|asc|limit|group|over|partition|continue|exists|values)\b|\b\d+(?:\.\d+)?\b)/gi;

function highlighted(line) {
  const parts = [];
  let cursor = 0;
  for (const match of line.matchAll(tokenPattern)) {
    const token = match[0];
    const type = /^["']/.test(token) ? 'string' : /^\d/.test(token) ? 'number'
      : /^(?:\/\/|#|--)/.test(token) ? 'comment' : 'keyword';
    parts.push(line.slice(cursor, match.index), node('span', { class: 'token-' + type }, token));
    cursor = match.index + token.length;
  }
  return [...parts, line.slice(cursor)];
}

function codePanel(text, mission, state) {
  const code = node('div', { class: 'arena-code', role: 'region', tabindex: '0', 'aria-labelledby': 'source-heading' });
  const pickLine = state.phase === 'line';
  const reviewed = state.phase === 'fix' || state.phase === 'feedback';
  for (const [index, line] of mission.code.split('\n').entries()) {
    const counter = node('span', { class: 'arena-line-no', 'aria-hidden': 'true' }, String(index + 1));
    const contents = node('code', {}, highlighted(line));
    if (pickLine) {
      code.append(node('button', { type: 'button', 'data-line': index, 'aria-pressed': 'false',
        'aria-label': text.line + ' ' + (index + 1) + '. ' + line.trim() }, counter, contents));
    } else {
      const mark = reviewed && mission.kind === 'line' && index === mission.line;
      code.append(node('div', { class: mark ? 'arena-source-line marked' : 'arena-source-line' }, counter, contents));
    }
  }
  return node('section', { class: 'arena-editor', 'aria-labelledby': 'source-heading' },
    node('header', {}, node('h3', { id: 'source-heading' }, text.code), node('span', {}, mission.language)), code);
}

function answerText(text, mission, stage, choice, lang) {
  if (choice === null) return node('span', {}, text.noAnswer);
  if (stage === 'line') return node('span', {}, text.line + ' ' + (choice + 1));
  const option = mission.options[choice];
  return typeof option === 'string' ? node('code', {}, option) : node('span', {}, option[lang]);
}

function answerReview(text, mission, answer, lang) {
  return node('div', { class: 'arena-answer-review' },
    node('strong', {}, answer.choice === null ? text.timedOut : answer.correct ? text.correct : text.incorrect),
    node('p', {}, text.yourAnswer + ' · ', answerText(text, mission, answer.stage, answer.choice, lang)),
    node('p', {}, text.expected + ' · ', answerText(text, mission, answer.stage,
      answer.stage === 'line' ? mission.line : mission.correct, lang)));
}

function responsePanel(text, mission, state, lang) {
  const answers = state.answers.filter(answer => answer.index === state.index);
  if (state.phase === 'feedback') {
    return node('section', { class: 'arena-panel arena-feedback' },
      heading(text.explain), answers.map(answer => answerReview(text, mission, answer, lang)),
      paragraph(mission.explanation[lang]),
      controls(action(state.index === state.ids.length - 1 ? text.viewResults : text.next, 'next', true)));
  }
  const label = state.phase === 'line' ? text.chooseLine : state.phase === 'fix' ? text.chooseFix : text.chooseAnswer;
  const form = node('form', { 'data-form': 'answer' });
  if (state.phase !== 'line') {
    const options = node('fieldset', { 'aria-labelledby': 'arena-step', class: 'arena-options' });
    for (const [index] of mission.options.entries()) {
      options.append(node('label', { class: 'arena-choice' },
        node('input', { type: 'radio', name: 'answer', value: index }), answerText(text, mission, state.phase, index, lang)));
    }
    form.append(options);
  }
  form.append(node('p', { class: 'arena-error', role: 'alert', hidden: '', 'data-error': '' }),
    controls(node('button', { class: 'action', type: 'submit' }, text.submit)));
  return node('section', { class: 'arena-panel arena-response' },
    heading(label), state.phase === 'fix' ? node('p', { class: 'arena-line-feedback' },
      answers[0].correct ? text.lineFound : text.lineMissed + ' ' + (mission.line + 1) + '.') : null, form);
}

export function missionView(text, mission, state, lang) {
  const clock = stat(text.time, state.mode === 'timed' ? '–' : text.untimed, { role: 'timer', 'data-timer': '' });
  const statistics = node('dl', { class: 'arena-stats' },
    stat(text.mission, (state.index + 1) + ' / ' + state.ids.length),
    stat(text.score, state.score + ' / 500'), clock, stat(text.streak, state.streak),
    stat(text.difficulty, text.difficulties[state.level]));
  return node('div', {},
    statistics,
    node('div', { class: 'arena-mission-heading' },
      node('div', {}, node('p', { class: 'arena-kind' }, text.types[mission.kind]),
        heading(mission.title[lang], 'mission-title'), paragraph(mission.prompt[lang])),
      controls(action(text.restart, 'restart'), action(text.exit, 'exit'))),
    node('div', { class: 'arena-layout' }, codePanel(text, mission, state), responsePanel(text, mission, state, lang)));
}

export function results(text, state, catalog, lang, records) {
  const summary = summarize(state);
  const statistics = node('dl', { class: 'arena-stats arena-result-stats' },
    stat(text.score, summary.score + ' / 500'), stat(text.accuracy, summary.accuracy + '%'),
    stat(text.correct, summary.correct), stat(text.incorrect, summary.incorrect),
    stat(text.bestStreak, summary.bestStreak), stat(text.expired, summary.expired),
    stat(text.difficulty, text.difficulties[state.level]), stat(text.mode, text.modes[state.mode]),
    state.mode === 'timed' ? stat(text.activeTime, Math.ceil(summary.elapsed / 1000) + ' ' + text.seconds) : null);
  const mistakes = state.ids.map((id, index) => {
    const mission = catalog.get(id);
    const wrong = state.answers.filter(answer => answer.index === index && !answer.correct);
    return wrong.length ? node('details', { class: 'arena-mistake' },
      node('summary', {}, mission.title[lang]), wrong.map(answer => answerReview(text, mission, answer, lang)),
      paragraph(mission.explanation[lang])) : null;
  }).filter(Boolean);
  return node('div', { class: 'arena-results' }, heading(text.results), statistics,
    controls(action(text.replay, 'restart', true), action(text.settings, 'change'), action(text.exit, 'exit')),
    node('div', { class: 'arena-layout' },
      node('section', { class: 'arena-panel' }, heading(text.review, 'arena-review'),
        mistakes.length ? mistakes : paragraph(text.noMistakes)), recordPanel(text, records)));
}
