// Runs once per new document, never on visibilitychange or GPS reacquisition.
(() => {
  const splash = document.getElementById('splash');
  const plate = splash.querySelector('img');
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    splash.hidden = true;
    document.body.classList.remove('booting', 'splash-playing');
    document.body.classList.add('meter-enter');
    setTimeout(() => document.body.classList.remove('meter-enter'), 1200);
  }
  async function begin() {
    // Bound loading time so a missing asset cannot trap the app on a black screen.
    await Promise.race([plate.decode().catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
    if (finished) return;
    document.body.classList.add('splash-playing');
    plate.addEventListener('animationend', finish, {once:true});
    setTimeout(finish, 4200);
  }
  // A hidden/returned app goes directly to the meter instead of replaying the intro.
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); });
  window.addEventListener('pagehide', finish);
  if (document.hidden) finish(); else begin();
})();
