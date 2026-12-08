// Overlay only: no changes to the instrument's coordinates or GPS state.
(() => {
  const display = document.getElementById('display');
  const controls = document.getElementById('controls');
  const pointers = new Set();
  let timer;
  const HIDE_AFTER_MS = 5000;
  function hide() {
    clearTimeout(timer);
    const restoreFocus = controls.contains(document.activeElement);
    controls.hidden = true;
    display.setAttribute('aria-expanded', 'false');
    if (restoreFocus) display.focus({preventScroll:true});
  }
  function arm() {
    clearTimeout(timer);
    if (!controls.hidden && pointers.size === 0) timer = setTimeout(hide, HIDE_AFTER_MS);
  }
  function show() {
    controls.hidden = false;
    display.setAttribute('aria-expanded', 'true');
    arm();
  }
  display.addEventListener('click', show);
  display.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      show();
      document.getElementById('demo').focus();
    }
  });
  for (const name of ['input','change','click','keydown','focusin']) controls.addEventListener(name, arm);
  controls.addEventListener('pointerdown', event => {
    pointers.add(event.pointerId);
    clearTimeout(timer);
  });
  for (const name of ['pointerup','pointercancel']) window.addEventListener(name, event => {
    if (pointers.delete(event.pointerId)) arm();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pointers.clear(); hide(); }
  });
  window.addEventListener('pagehide', () => { pointers.clear(); hide(); });
})();
