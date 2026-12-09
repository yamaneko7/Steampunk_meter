// One SVG and one GPS controller. Rotation changes only artwork coordinates.
(() => {
  const panel = document.getElementById('panel');
  const background = panel.querySelector('image');
  const digitGroups = document.getElementById('digits').children;
  const direction = window.matchMedia('(orientation: portrait)');
  const layouts = {
    landscape: {
      width:1846, height:852, image:'background.png',
      centers:[647,924,1205], y:254, sx:1.55, sy:1.37,
      lamps:[500,560,1280,1344], lampY:710, radius:17, statusX:922, statusY:813
    },
    portrait: {
      width:942, height:1670, image:'background-portrait.png',
      centers:[200,478,750], y:639, sx:1.55, sy:1.43,
      lamps:[86,148,795,858], lampY:1157, radius:19, statusX:470, statusY:1308
    }
  };
  function update() {
    const layout = layouts[direction.matches ? 'portrait' : 'landscape'];
    panel.setAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);
    background.setAttribute('href', layout.image);
    background.setAttribute('width', layout.width);
    background.setAttribute('height', layout.height);
    layout.centers.forEach((x,i) => digitGroups[i].setAttribute('transform',
      `translate(${x-layout.sx*50} ${layout.y}) scale(${layout.sx} ${layout.sy})`));
    ['gpsLamp','lampA','lampB','lampC'].forEach((id,i) => {
      const lamp = document.getElementById(id);
      lamp.setAttribute('cx', layout.lamps[i]);
      lamp.setAttribute('cy', layout.lampY);
      lamp.setAttribute('r', layout.radius);
    });
    const status = document.getElementById('modeText');
    status.setAttribute('x', layout.statusX);
    status.setAttribute('y', layout.statusY);
  }
  direction.addEventListener('change', update);
  update();
})();
