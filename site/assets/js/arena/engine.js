export const levels = Object.freeze({ junior: 45, middle: 60, senior: 75 });
export const modes = ['timed', 'practice'];
export const sessionSize = 5;

export function chooseMissions(bank, level, random = Math.random) {
  const pool = bank.filter(item => item.level === level).map(item => item.id);
  if (pool.length < sessionSize) throw new RangeError('Not enough missions for this level');
  for (let index = 0; index < sessionSize; index++) {
    const other = index + Math.floor(random() * (pool.length - index));
    [pool[index], pool[other]] = [pool[other], pool[index]];
  }
  return pool.slice(0, sessionSize);
}

export function startSession(bank, level, mode, now, ids) {
  if (!Object.hasOwn(levels, level) || !modes.includes(mode) || !Number.isSafeInteger(now)
      || now < 0 || now > Number.MAX_SAFE_INTEGER - 75000) return null;
  if (ids === undefined) ids = chooseMissions(bank, level);
  if (!Array.isArray(ids) || ids.length !== sessionSize || new Set(ids).size !== sessionSize) return null;
  const catalog = new Map(bank.map(item => [item.id, item]));
  if (ids.some(id => catalog.get(id)?.level !== level)) return null;
  return {
    level, mode, ids: [...ids], started: now, opened: now, index: 0,
    deadline: mode === 'timed' ? now + levels[level] * 1000 : null,
    phase: catalog.get(ids[0]).kind === 'line' ? 'line' : 'answer',
    score: 0, streak: 0, bestStreak: 0, elapsed: 0, answers: [], events: [],
  };
}

function addAnswer(state, stage, choice, expected, points) {
  const correct = choice === expected;
  const streak = correct ? state.streak + 1 : 0;
  return { ...state, streak, bestStreak: Math.max(streak, state.bestStreak),
    score: state.score + (correct ? points : 0),
    answers: [...state.answers, { index: state.index, stage, choice, correct }] };
}

function atFeedback(state, at) {
  return { ...state, phase: 'feedback', deadline: null,
    elapsed: state.elapsed + Math.max(0, at - state.opened) };
}

function active(state) { return ['line', 'fix', 'answer'].includes(state.phase); }

export function advance(state, event, catalog) {
  if (!state || !event || !Number.isSafeInteger(event.at)
      || event.at < (state.events.at(-1)?.at ?? state.started)) return state;
  const mission = catalog.get(state.ids[state.index]);
  let next;
  let entry;
  if (active(state) && state.deadline !== null && event.at >= state.deadline) {
    const at = state.deadline;
    if (state.phase === 'line') {
      const expiredLine = addAnswer(state, 'line', null, mission.line, 50);
      next = addAnswer(expiredLine, 'fix', null, mission.correct, 50);
    } else {
      next = addAnswer(state, state.phase, null, mission.correct, state.phase === 'fix' ? 50 : 100);
    }
    next = atFeedback(next, at);
    entry = { type: 'expire', at };
  } else if (event.type === 'answer' && active(state) && Number.isInteger(event.choice)) {
    const isLine = state.phase === 'line';
    const choiceCount = isLine ? mission.code.split('\n').length : mission.options.length;
    if (event.choice < 0 || event.choice >= choiceCount || event.stage !== state.phase || event.index !== state.index) return state;
    next = addAnswer(state, state.phase, event.choice, isLine ? mission.line : mission.correct,
      state.phase === 'answer' ? 100 : 50);
    next = isLine ? { ...next, phase: 'fix' } : atFeedback(next, event.at);
    entry = { type: 'answer', at: event.at, choice: event.choice, stage: event.stage, index: event.index };
  } else if (event.type === 'next' && state.phase === 'feedback') {
    const index = state.index + 1;
    if (index === state.ids.length) next = { ...state, phase: 'results' };
    else next = { ...state, index, opened: event.at,
      deadline: state.mode === 'timed' ? event.at + levels[state.level] * 1000 : null,
      phase: catalog.get(state.ids[index]).kind === 'line' ? 'line' : 'answer' };
    entry = { type: 'next', at: event.at };
  } else {
    return state;
  }
  return { ...next, events: [...state.events, entry] };
}

export function summarize(state) {
  const correct = state.answers.filter(answer => answer.correct).length;
  const expired = state.answers.filter(answer => answer.choice === null).length;
  return { correct, incorrect: state.answers.length - correct, expired, score: state.score,
    accuracy: state.answers.length ? Math.round(100 * correct / state.answers.length) : 0,
    bestStreak: state.bestStreak, elapsed: state.elapsed };
}
