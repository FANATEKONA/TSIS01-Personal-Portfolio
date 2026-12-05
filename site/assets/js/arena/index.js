import { advance, levels, startSession } from './engine.js';
import { bank, catalog } from './challenges.js';
import { copy } from './copy.js';
import { getRecords, saveRecords, restoreSession, storeSession, updateRecords, recordKey } from './storage.js';
import { missionView, results, setup, welcome } from './view.js';

const root = document.querySelector('[data-arena]');
const live = document.querySelector('[data-arena-live]');
const fallback = document.querySelector('[data-arena-fallback]');
const lang = document.documentElement.lang;
const text = copy[lang];
const clockEpoch = Date.now();
const clockOrigin = performance.now();
const now = () => Math.floor(clockEpoch + performance.now() - clockOrigin);

function storage(name) {
  try {
    const area = window[name];
    area.getItem(recordKey);
    return area;
  } catch { return null; }
}

const local = storage('localStorage');
const session = storage('sessionStorage');
let state = restoreSession(session, bank, catalog, now());
let screen = state ? (state.phase === 'results' ? 'results' : 'mission') : 'welcome';
let records = getRecords(local);
let level = state?.level ?? 'junior';
let mode = state?.mode ?? 'timed';
let selectedLine = null;
let timer = null;
let warned = false;
let storageFailed = !local || !session;

function updateStorageWarning() {
  const note = document.querySelector('[data-arena-storage]');
  note.hidden = !storageFailed;
  note.textContent = storageFailed ? text.storage : '';
}

function saveProgress() {
  if (session && !storeSession(session, state)) storageFailed = true;
  updateStorageWarning();
}

function announce(message) { live.textContent = message; }

function refreshTimer() {
  clearTimeout(timer);
  timer = null;
  const display = root.querySelector('[data-timer]');
  if (!display || state.deadline === null) {
    if (display && state.mode === 'timed') display.textContent = '–';
    return;
  }
  const time = now();
  if (time >= state.deadline) {
    dispatch({ type: 'tick', at: time });
    return;
  }
  const seconds = Math.ceil((state.deadline - time) / 1000);
  display.textContent = seconds + ' ' + text.seconds;
  if (!warned && seconds <= 10) {
    warned = true;
    announce(text.clockWarning);
  }
  if (!document.hidden) timer = setTimeout(refreshTimer, 200);
}

function render(focus = false) {
  clearTimeout(timer);
  selectedLine = null;
  root.dataset.screen = screen;
  document.querySelector('.arena-page').dataset.screen = screen;
  let content;
  if (screen === 'setup') content = setup(text, level, mode);
  else if (screen === 'results') content = results(text, state, catalog, lang, records);
  else if (screen === 'mission') content = missionView(text, catalog.get(state.ids[state.index]), state, lang);
  else content = welcome(text, records);
  root.replaceChildren(content);
  if (focus) {
    const newMission = state?.phase === 'line' || state?.phase === 'answer';
    const target = root.querySelector(newMission ? '#mission-title' : '#arena-step')
      ?? root.querySelector('[data-action="setup"]');
    target?.focus();
  }
  refreshTimer();
}

function dispatch(event) {
  const previous = state;
  const next = advance(previous, event, catalog);
  if (next === previous) return;
  if (next.index !== previous.index) warned = false;
  if (next.phase === 'results') {
    if (local && !storageFailed) records = getRecords(local);
    records = updateRecords(records, next);
    if (local && !saveRecords(local, records)) storageFailed = true;
    screen = 'results';
  }
  state = next;
  saveProgress();
  if (next.events.at(-1).type === 'expire') announce(text.timedOut);
  else {
    const latest = next.answers.at(-1);
    announce(event.type === 'answer' && latest ? (latest.correct ? text.correct : text.incorrect) : '');
  }
  render(true);
}

function start() {
  state = startSession(bank, level, mode, now());
  screen = 'mission';
  warned = false;
  announce('');
  saveProgress();
  render(true);
}

function leave(nextScreen) {
  state = null;
  screen = nextScreen;
  announce('');
  saveProgress();
  render(true);
}

root.addEventListener('click', event => {
  const line = event.target.closest('[data-line]');
  if (line && state?.phase === 'line') {
    selectedLine = Number(line.dataset.line);
    for (const control of root.querySelectorAll('[data-line]')) {
      control.setAttribute('aria-pressed', String(control === line));
    }
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'next') dispatch({ type: 'next', at: now() });
  else if (action === 'setup' || action === 'change') leave('setup');
  else if (action === 'welcome') leave('welcome');
  else if (action === 'restart' && (screen === 'results' || window.confirm(text.restartConfirm))) start();
  else if (action === 'exit' && (screen === 'results' || window.confirm(text.exitConfirm))) leave('welcome');
  else if (action === 'clear' && window.confirm(text.clearConfirm)) {
    records = {};
    if (local && !saveRecords(local, records)) storageFailed = true;
    updateStorageWarning();
    render(true);
    announce(text.cleared);
  }
});

root.addEventListener('keydown', event => {
  const current = event.target.closest('[data-line]');
  if (!current || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const index = Number(current.dataset.line) + (event.key === 'ArrowUp' ? -1 : 1);
  root.querySelector('[data-line="' + index + '"]')?.focus();
});

root.addEventListener('change', event => {
  if (event.target.name === 'level' && Object.hasOwn(levels, event.target.value)) {
    level = event.target.value;
    root.querySelector('[value="timed"] + span small').textContent = levels[level] + ' ' + text.seconds;
  } else if (event.target.name === 'mode') mode = event.target.value;
});

root.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.dataset.form === 'setup' && screen === 'setup') {
    start();
    return;
  }
  if (!state || event.target.dataset.form !== 'answer') return;
  const checked = event.target.querySelector('[name="answer"]:checked');
  const choice = state.phase === 'line' ? selectedLine : checked ? Number(checked.value) : null;
  if (choice === null) {
    const error = root.querySelector('[data-error]');
    error.hidden = false;
    error.textContent = text.choose;
    return;
  }
  dispatch({ type: 'answer', at: now(), stage: state.phase, index: state.index, choice });
});

document.addEventListener('visibilitychange', refreshTimer);
window.addEventListener('pageshow', event => {
  if (!event.persisted || !session || storageFailed) {
    refreshTimer();
    return;
  }
  state = restoreSession(session, bank, catalog, now());
  screen = state ? (state.phase === 'results' ? 'results' : 'mission') : 'welcome';
  if (state) ({ level, mode } = state);
  warned = false;
  records = getRecords(local);
  saveProgress();
  render();
});
window.addEventListener('storage', event => {
  if (event.key !== recordKey || !local) return;
  records = getRecords(local);
  if (screen === 'welcome' || screen === 'results') render();
});
fallback.hidden = true;
root.hidden = false;
saveProgress();
render();
