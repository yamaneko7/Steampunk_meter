
const paths=["M49 12 C25 10 15 34 16 76 C15 119 25 145 49 146 C74 147 85 119 84 78 C85 36 75 13 49 12 Z", "M28 39 Q43 28 54 13 L53 146", "M17 40 C18 5 79 0 82 39 C85 66 51 87 29 116 Q17 132 17 145 L84 144", "M20 22 Q47 5 69 17 C91 31 82 62 51 73 C84 73 91 103 77 129 Q56 158 19 137", "M66 13 L15 99 L86 98 M66 13 L65 146", "M80 15 L24 14 L19 72 C49 53 81 66 83 102 C85 142 45 158 18 133", "M77 17 C36 3 15 43 16 91 C15 126 28 146 51 146 C94 145 95 77 53 75 Q29 73 17 94", "M16 15 L83 14 Q60 53 46 91 L32 146", "M49 76 C8 58 12 12 49 12 C88 11 93 58 49 76 C1 96 12 147 50 147 C93 147 98 96 49 76 Z", "M23 141 C65 158 85 115 84 65 C84 31 72 12 49 12 C7 12 6 82 48 83 Q72 83 83 62"];const ns='http://www.w3.org/2000/svg', $=id=>document.getElementById(id);function el(tag,attrs,parent){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e}const groups=[647,924,1205].map(x=>el('g',{transform:`translate(${x-77.5} 254) scale(1.55 1.37)`},$('digits')));
// null means no valid speed; render a single zero without asserting GPS lock.
let mode = 'idle', watch = null, last = 0, current = null, generation = 0;
let altitude = null, lastAltitude = 0;
const STALE_MS = 5000;
function draw(v) {
  current = v;
  const s = String(Math.round(v === null ? 0 : v)).padStart(3, ' ');
  groups.forEach((g, i) => {
    g.replaceChildren();
    if (s[i] === ' ') return;
    const d = paths[Number(s[i])];
    // Soft light inside the glass; shares the digit's intensity and off state.
    el('ellipse',{cx:50,cy:78,rx:68,ry:155,fill:'url(#tubeScatter)','pointer-events':'none'},g);
    for (const [stroke,width,opacity,filter] of [['#ff582c',9,.48,'url(#glow)'],['#ff851f',4.6,.95,'url(#neonEdge)'],['#ffd16a',1.8,1,'url(#neonCore)']]) {
      el('path',{d,fill:'none',stroke,'stroke-width':width,opacity,filter,'stroke-linecap':'round','stroke-linejoin':'round'},g);
    }
    g.setAttribute('opacity', Number($('brightness').value)/100);
  });
  describePanel();
}
function describePanel() {
  const speedText = current === null ? '0 km/h（速度未取得）' : `${mode === 'demo' ? 'デモ ' : ''}${Math.round(current)} km/h`;
  $('panel').setAttribute('aria-label', speedText + '、' + (altitude === null ? '高度未取得' : `高度 ${altitude} m`));
}
function drawAltitude(v, timestamp = 0) {
  altitude = typeof v === 'number' && Number.isFinite(v) && Math.abs(Math.round(v)) <= 9999 ? Math.round(v) : null;
  lastAltitude = altitude === null ? 0 : timestamp;
  window.altimeter?.set(altitude, mode === 'demo');
  describePanel();
}
function state(s) {
  $('status').textContent = s;
  $('modeText').textContent = mode === 'demo' ? 'DEMO MODE' :
    mode === 'gps' && current !== null ? 'SIGNAL LOCKED' :
    s === 'GPS 測位中' ? 'ACQUIRING SIGNAL' : 'NO SIGNAL';
  $('gpsLamp').setAttribute('opacity', mode === 'gps' && current !== null ? 1 : 0);
  $('speed').disabled = mode !== 'demo';
  $('demoAltitude').disabled = mode !== 'demo';
  $('demo').setAttribute('aria-pressed', mode === 'demo');
  $('gps').setAttribute('aria-pressed', mode === 'gps');
}
function blankSpeed(message) { draw(null); state(message); }
function blank(message) { drawAltitude(null); blankSpeed(message); }
function stop() {
  generation++;
  if (watch !== null) navigator.geolocation.clearWatch(watch);
  watch = null;
  last = 0;
}
function startGPS() {
  stop();
  mode = 'gps';
  blank('GPS 測位中');
  if (!window.isSecureContext) { blank('GPS不可：HTTPSが必要'); return; }
  if (!navigator.geolocation) { blank('GPS非対応のブラウザ'); return; }
  if (document.hidden) { blank('GPS 一時停止'); return; }
  const token = generation;
  try {
    watch = navigator.geolocation.watchPosition(p => {
      if (token !== generation || mode !== 'gps' || document.hidden) return;
      const age = Date.now() - p.timestamp;
      if (!Number.isFinite(age) || age < 0 || age >= STALE_MS) {
        blank('GPS 更新待ち'); return;
      }
      // Altitude and speed are independently optional in a GPS fix.
      drawAltitude(p.coords.altitude, p.timestamp);
      const speed = p.coords.speed;
      if (typeof speed !== 'number' || !Number.isFinite(speed) || speed < 0) {
        blankSpeed('GPS 速度未取得'); return;
      }
      const kmh = speed * 3.6;
      if (Math.round(kmh) > 999) { blankSpeed('GPS 表示範囲外'); return; }
      last = p.timestamp;
      draw(kmh);
      state('GPS 速度取得');
    }, error => {
      if (token !== generation || mode !== 'gps' || document.hidden) return;
      blank(({1:'GPS 許可が必要です',2:'GPS 測位できません',3:'GPS 更新待ち（タイムアウト）'})[error.code] || 'GPS 取得エラー');
      if (error.code === 1) stop();
    }, {enableHighAccuracy:true,maximumAge:0,timeout:10000});
  } catch {
    stop();
    blank('GPS 開始できません');
  }
}
$('demo').onclick = () => {
  stop(); mode = 'demo'; draw(Number($('speed').value)); drawAltitude($('demoAltitude').valueAsNumber); state('DEMO — 実測ではありません');
};
$('speed').oninput = () => { if (mode === 'demo') draw(Number($('speed').value)); };
$('demoAltitude').oninput = () => { if (mode === 'demo') drawAltitude($('demoAltitude').valueAsNumber); };
$('brightness').oninput = () => draw(current);
$('gps').onclick = startGPS;
setInterval(() => {
  if (mode !== 'gps') return;
  const now = Date.now();
  if (altitude !== null && (now - lastAltitude >= STALE_MS || now < lastAltitude)) drawAltitude(null);
  if (current !== null && (now - last >= STALE_MS || now < last)) blankSpeed('GPS 更新待ち');
}, 250);
document.addEventListener('visibilitychange', () => {
  if (mode !== 'gps') return;
  if (document.hidden) { stop(); blank('GPS 一時停止'); }
  else startGPS();
});
window.addEventListener('pagehide', () => {
  stop(); if (mode === 'gps') blank('GPS 一時停止');
});
window.addEventListener('pageshow', event => {
  if (event.persisted && mode === 'gps' && !document.hidden) startGPS();
});

function animate(t){for(const [i,id] of ['lampA','lampB','lampC'].entries())$(id).setAttribute('opacity',.35+.45*(.5+.5*Math.sin(t/(850+i*410)+i*2)));requestAnimationFrame(animate)}draw(null);requestAnimationFrame(animate);

// Start acquisition in parallel with the one-time document startup animation.
startGPS();
