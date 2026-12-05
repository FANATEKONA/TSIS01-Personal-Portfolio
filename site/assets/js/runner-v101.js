const pauseKey = 'portfolio.ascii-motion.paused';

function mountRunner(root) {
  const video = root.querySelector('video');
  const button = root.querySelector('[data-runner-control]');
  const status = root.querySelector('[data-runner-status]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sources = [...video.querySelectorAll('source')].filter(source => video.canPlayType(source.type));
  const failedSources = new Set();
  let intersecting = !window.IntersectionObserver;
  let pageActive = true;
  let manuallyPaused = false;
  try { manuallyPaused = sessionStorage.getItem(pauseKey) === '1'; } catch { /* Optional storage. */ }
  let reduced = motion.matches;
  let userMotion = false;
  let blocked = false;
  let failed = sources.length === 0;
  let pending;
  let interrupted = false;

  function mayPlay() {
    return intersecting && pageActive && !document.hidden && !manuallyPaused &&
      (!motion.matches || userMotion) && !blocked && !failed;
  }

  function label() {
    button.hidden = failed;
    button.textContent = video.paused ? button.dataset.play : button.dataset.pause;
    const message = failed ? status.dataset.unavailable :
      !video.paused && video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA ? status.dataset.loading : '';
    if (status.textContent !== message) status.textContent = message;
    status.hidden = !message;
  }

  function fail() {
    failed = true;
    video.pause();
    label();
  }

  function sync() {
    if (!mayPlay()) {
      if (pending) interrupted = true;
      if (!video.paused) video.pause();
      label();
      return;
    }
    if (!video.paused || pending) return;
    interrupted = false;
    pending = video.play()
      .catch(error => {
        if (error.name === 'NotSupportedError') fail();
        else if (error.name === 'NotAllowedError') blocked = true;
      })
      .finally(() => {
        pending = undefined;
        label();
        if (interrupted && mayPlay()) sync();
      });
  }

  function motionChanged() {
    if (reduced === motion.matches) return;
    reduced = motion.matches;
    userMotion = false;
    sync();
  }

  button.addEventListener('click', () => {
    manuallyPaused = !video.paused;
    userMotion = !manuallyPaused && motion.matches;
    blocked = false;
    try {
      if (manuallyPaused) sessionStorage.setItem(pauseKey, '1');
      else sessionStorage.removeItem(pauseKey);
    } catch { /* Optional storage. */ }
    sync();
  });
  for (const event of ['play', 'pause', 'playing', 'waiting', 'loadeddata', 'emptied']) {
    video.addEventListener(event, label);
  }
  video.addEventListener('timeupdate', () => {
    motionChanged();
    if (!video.paused && !mayPlay()) sync();
  });
  video.addEventListener('error', fail);
  for (const source of sources) source.addEventListener('error', () => {
    failedSources.add(source);
    if (failedSources.size === sources.length) fail();
  });
  motion.addEventListener('change', motionChanged);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { pageActive = false; sync(); });
  window.addEventListener('pageshow', () => { pageActive = true; sync(); });
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting && entry.intersectionRatio >= .04;
      sync();
    }, { threshold: [.04] }).observe(video);
  }
  video.controls = false;
  video.muted = true;
  root.dataset.runnerPlayback = 'native';
  label();
  sync();
}

for (const runner of document.querySelectorAll('[data-ascii-runner]')) mountRunner(runner);
