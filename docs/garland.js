(function () {
  const ENABLED_KEY = 'site_garland_enabled';
  const MODE_KEY = 'site_garland_mode';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const MODES = [
    { id: 'breath', label: 'Breath' },
    { id: 'wave', label: 'Wave' },
    { id: 'chase', label: 'Chase' },
    { id: 'twinkle', label: 'Twinkle' },
    { id: 'sparkle', label: 'Sparkle' },
    { id: 'static', label: 'Static' },
  ];
  const VALID_MODES = new Set(MODES.map((m) => m.id));

  const scriptEl = document.currentScript;
  const attrMode = scriptEl?.dataset?.mode;
  const attrOffset = Number(scriptEl?.dataset?.bulbOffset ?? 2);
  const bulbOffset = Number.isFinite(attrOffset) ? attrOffset : 2;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isEnabled = localStorage.getItem(ENABLED_KEY) !== '0';

  const savedMode = localStorage.getItem(MODE_KEY);
  let currentMode = VALID_MODES.has(savedMode)
    ? savedMode
    : VALID_MODES.has(attrMode)
      ? attrMode
      : prefersReduced
        ? 'static'
        : 'breath';

  const frame = document.createElement('div');
  frame.className = 'garland-frame' + (isEnabled ? '' : ' is-hidden');
  frame.dataset.mode = currentMode;
  frame.setAttribute('aria-hidden', 'true');

  const topStrip = document.createElement('ul');
  topStrip.className = 'garland-strip garland-top';

  const leftStrip = document.createElement('ul');
  leftStrip.className = 'garland-strip garland-left';

  const rightStrip = document.createElement('ul');
  rightStrip.className = 'garland-strip garland-right';

  frame.append(topStrip, leftStrip, rightStrip);
  document.body.appendChild(frame);

  function hash01(n) {
    const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function buildNodes(length, minStep, maxStep, seed) {
    const nodes = [0];
    let pos = 0;
    let i = 0;
    while (pos < length - minStep * 0.6) {
      const step = minStep + hash01(seed * 100 + i) * (maxStep - minStep);
      pos += step;
      if (pos >= length) break;
      nodes.push(pos);
      i++;
    }
    nodes.push(length);
    return nodes;
  }

  function buildStrip(strip, width, height, axis, seed) {
    strip.innerHTML = '';

    const length = axis === 'top' ? width : height;
    const nodes = buildNodes(length, 44, 86, seed);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'garland-wire');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('preserveAspectRatio', 'none');

    const path = document.createElementNS(SVG_NS, 'path');
    let d = '';

    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const mid = (a + b) / 2;
      const r = hash01(seed * 1000 + i * 7);

      if (axis === 'top') {
        const anchorY = 2 + hash01(seed * 50 + i) * 2;
        const sag = 4 + r * 5;
        const ctrlY = anchorY + sag * 1.9;
        const bulbY = anchorY + sag * 1.35 + bulbOffset;

        if (i === 0) d += `M ${a.toFixed(1)} ${anchorY.toFixed(1)} `;
        d += `Q ${mid.toFixed(1)} ${ctrlY.toFixed(1)} ${b.toFixed(1)} ${anchorY.toFixed(1)} `;

        if (i < nodes.length - 2 || length - b > 24) {
          addBulb(strip, mid, bulbY, i, seed);
        }
      } else if (axis === 'left') {
        const baseX = 3;
        const sway = (r - 0.5) * 6;
        const ctrlX = Math.max(1.5, Math.min(width - 2, baseX + sway));
        const bulbX = baseX + sway * 0.65;

        if (i === 0) d += `M ${baseX} ${a.toFixed(1)} `;
        d += `Q ${ctrlX.toFixed(1)} ${mid.toFixed(1)} ${baseX} ${b.toFixed(1)} `;

        addBulb(strip, bulbX, mid, i, seed);
      } else {
        const baseX = width - 3;
        const sway = (r - 0.5) * 6;
        const ctrlX = Math.max(2, Math.min(width - 1.5, baseX + sway));
        const bulbX = baseX + sway * 0.65;

        if (i === 0) d += `M ${baseX} ${a.toFixed(1)} `;
        d += `Q ${ctrlX.toFixed(1)} ${mid.toFixed(1)} ${baseX} ${b.toFixed(1)} `;

        addBulb(strip, bulbX, mid, i, seed);
      }
    }

    path.setAttribute('d', d.trim());
    svg.appendChild(path);
    strip.prepend(svg);
  }

  function addBulb(strip, x, y, index, seed) {
    const bulb = document.createElement('li');
    bulb.className = 'garland-bulb';
    bulb.style.left = `${x.toFixed(1)}px`;
    bulb.style.top = `${y.toFixed(1)}px`;

    const delay = -(hash01(seed * 31 + index) * 4).toFixed(2);
    const duration = (3.2 + hash01(seed * 97 + index) * 2.4).toFixed(2);
    const waveDelay = ((index * 0.14 + seed * 0.4) % 2.8).toFixed(2);
    const chaseDelay = ((index % 4) * 0.4).toFixed(2);
    const twinkleDuration = (3.8 + hash01(seed * 131 + index) * 3.4).toFixed(2);
    const sparkleDuration = (2.6 + hash01(seed * 173 + index) * 3.0).toFixed(2);

    bulb.style.setProperty('--delay', `${delay}s`);
    bulb.style.setProperty('--duration', `${duration}s`);
    bulb.style.setProperty('--wave-delay', `${waveDelay}s`);
    bulb.style.setProperty('--chase-delay', `${chaseDelay}s`);
    bulb.style.setProperty('--twinkle-duration', `${twinkleDuration}s`);
    bulb.style.setProperty('--sparkle-duration', `${sparkleDuration}s`);

    strip.appendChild(bulb);
  }

  function render() {
    const topW = Math.max(120, topStrip.clientWidth || window.innerWidth - 32);
    const topH = Math.max(18, topStrip.clientHeight || 24);
    const leftW = Math.max(14, leftStrip.clientWidth || 18);
    const leftH = Math.max(120, leftStrip.clientHeight || window.innerHeight - 40);
    const rightW = Math.max(14, rightStrip.clientWidth || 18);
    const rightH = Math.max(120, rightStrip.clientHeight || window.innerHeight - 40);

    buildStrip(topStrip, topW, topH, 'top', 1);
    buildStrip(leftStrip, leftW, leftH, 'left', 2);
    buildStrip(rightStrip, rightW, rightH, 'right', 3);
  }

  render();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 200);
  });

  // Controls + popover
  const controls = document.createElement('div');
  controls.className = 'garland-controls';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'garland-toggle' + (isEnabled ? '' : ' is-off');
  toggleBtn.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5l1.6 4.1 4.4.3-3.4 2.8 1.1 4.3L8 10.7l-3.7 2.3 1.1-4.3L2 5.9l4.4-.3L8 1.5z"/></svg>';

  const popover = document.createElement('div');
  popover.className = 'garland-popover';
  popover.setAttribute('role', 'menu');

  const header = document.createElement('div');
  header.className = 'garland-popover-header';
  header.innerHTML = '<span>Garland mode</span>';

  const powerBtn = document.createElement('button');
  powerBtn.type = 'button';
  powerBtn.className = 'garland-power-btn';
  header.appendChild(powerBtn);
  popover.appendChild(header);

  const modeButtons = new Map();

  function syncUi() {
    frame.classList.toggle('is-hidden', !isEnabled);
    frame.dataset.mode = currentMode;

    toggleBtn.classList.toggle('is-off', !isEnabled);
    toggleBtn.title = isEnabled
      ? `Garland (${currentMode}) — click for modes, right-click to toggle`
      : 'Garland (off) — click for modes, right-click to toggle';

    powerBtn.textContent = isEnabled ? 'Turn off' : 'Turn on';
    powerBtn.title = isEnabled ? 'Turn off garland' : 'Turn on garland';

    modeButtons.forEach((btn, id) => {
      btn.classList.toggle('is-active', id === currentMode);
    });
  }

  function setEnabled(next) {
    isEnabled = Boolean(next);
    localStorage.setItem(ENABLED_KEY, isEnabled ? '1' : '0');
    syncUi();
  }

  function setMode(nextMode) {
    if (!VALID_MODES.has(nextMode)) return;
    currentMode = nextMode;
    localStorage.setItem(MODE_KEY, currentMode);
    if (!isEnabled) isEnabled = true;
    localStorage.setItem(ENABLED_KEY, '1');
    syncUi();
  }

  MODES.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'garland-mode-btn';
    btn.textContent = m.label;
    btn.title = `${m.label} lighting mode`;
    btn.addEventListener('click', () => {
      setMode(m.id);
      popover.classList.remove('is-open');
    });
    modeButtons.set(m.id, btn);
    popover.appendChild(btn);
  });

  powerBtn.addEventListener('click', () => setEnabled(!isEnabled));

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    popover.classList.toggle('is-open');
  });

  toggleBtn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    setEnabled(!isEnabled);
  });

  document.addEventListener('click', (e) => {
    if (!controls.contains(e.target)) {
      popover.classList.remove('is-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') popover.classList.remove('is-open');
  });

  syncUi();
  controls.append(popover, toggleBtn);
  document.body.appendChild(controls);
})();