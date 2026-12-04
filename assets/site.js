// samdyatt.com: the desk, the lamp, the seasonal Tinsel pile and a terminal. No dependencies.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const narrow = () => innerWidth <= 760;
  const CAL = 'https://cal.com/sam.dyatt';
  const SVG = 'http://www.w3.org/2000/svg';


  /* ---------- sound: off by default, every sound synthesized here (no files) ---------- */
  const SFX = (() => {
    let ctx = null, on = false;
    try { on = localStorage.getItem('sound') === 'on' } catch {}
    const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C() } if (ctx.state === 'suspended') ctx.resume(); return ctx };
    const noise = (c, dur) => { const b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s };
    const env = (c, g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec) };
    const S = {
      tick(c, t) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = 2600; env(c, g, t, .001, .08, .012); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .03) },
      key(c, t) { const n = noise(c, .03), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 1.2; env(c, g, t, .001, .18, .025); n.connect(f).connect(g).connect(c.destination); n.start(t) },
      lamp(c, t) { [0, .09].forEach((dt, i) => { const n = noise(c, .04), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = i ? 2400 : 1700; f.Q.value = 2; env(c, g, t + dt, .001, .5, .03); n.connect(f).connect(g).connect(c.destination); n.start(t + dt); const o = c.createOscillator(), og = c.createGain(); o.frequency.value = 95; env(c, og, t + dt, .002, .25, .05); o.connect(og).connect(c.destination); o.start(t + dt); o.stop(t + dt + .1) }) },
      chime(c, t) { const out = c.createGain(); out.gain.value = .16; out.connect(c.destination); [130.81, 196, 261.63, 329.63, 392, 587.33].forEach((fq, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = fq; o.detune.value = (i - 2.5) * 3; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .04); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6); o.connect(g).connect(out); o.start(t); o.stop(t + 2.7) }) },
      tardis(c, t) {
        const out = c.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(.22, t + .25); out.gain.setValueAtTime(.22, t + 1.5); out.gain.exponentialRampToValueAtTime(0.0001, t + 2.1); out.connect(c.destination);
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 7; f.connect(out);
        const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t);
        for (let k = 0; k < 4; k++) { const s = t + k * .5; f.frequency.setValueAtTime(320, s); f.frequency.exponentialRampToValueAtTime(1500, s + .3); f.frequency.exponentialRampToValueAtTime(320, s + .5); o.frequency.setValueAtTime(70, s); o.frequency.linearRampToValueAtTime(88, s + .3); o.frequency.linearRampToValueAtTime(70, s + .5) }
        const n = noise(c, 2.1), ng = c.createGain(); ng.gain.value = .35; n.connect(ng).connect(f); o.connect(f); o.start(t); o.stop(t + 2.1); n.start(t);
      }
    };
    const play = (name) => { if (!on) return; const c = ac(); if (c && S[name]) S[name](c, c.currentTime + .01) };
    const set = (v) => { on = v; try { localStorage.setItem('sound', v ? 'on' : 'off') } catch {} const b = document.getElementById('soundbtn'); if (b) { b.setAttribute('aria-pressed', String(v)); b.setAttribute('aria-label', v ? 'Turn sound off' : 'Turn sound on'); b.title = v ? 'Sound is on' : 'Sound is off' } if (v) { ac(); play('tick') } };
    return { play, set, get on() { return on } };
  })();
  (() => { const b = document.getElementById('soundbtn'); if (b && SFX.on) { b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Turn sound off'); b.title = 'Sound is on' } })();
  document.getElementById('soundbtn')?.addEventListener('click', () => SFX.set(!SFX.on));
  /* ---------- header ---------- */
  const header = $('.site-header'), hero = $('.desk-hero'), desk = $('#desk'), scroller = $('#desk-scroll');
  if (header && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => header.classList.toggle('stuck', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
  }
  const menuBtn = $('.menu-btn'), links = $('.nav-links');
  menuBtn?.addEventListener('click', () => menuBtn.setAttribute('aria-expanded', String(links.classList.toggle('open'))));
  links?.addEventListener('click', (e) => { if (e.target.closest('a')) { links.classList.remove('open'); menuBtn?.setAttribute('aria-expanded', 'false') } });
  const mmPx = () => desk ? desk.offsetWidth / (narrow() ? 333 : 840) : 1;

  /* ---------- the laptop clock ---------- */
  const tick = () => $$('[data-clock]').forEach((c) => (c.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })));
  tick(); setInterval(tick, 30000);

  /* ---------- phones: start the desk centred on the laptop ---------- */
  const centreDesk = () => {};
  centreDesk();
  addEventListener('resize', centreDesk);

  /* ---------- desk lamp ---------- */
  const lightSwitch = $('#lightswitch');
  const setLamp = (xmm, ymm) => { const k = mmPx(); desk.style.setProperty('--x', xmm * k + 'px'); desk.style.setProperty('--y', ymm * k + 'px') };
  const setLit = (on) => {
    hero?.classList.toggle('lit', on);
    document.documentElement.classList.toggle('lights-on', on);
    lightSwitch?.setAttribute('aria-pressed', String(on));
    lightSwitch?.setAttribute('aria-label', on ? 'Turn the desk lights off' : 'Turn the desk lights on');
    return on;
  };
  let pointerSeen = false;
  const moveLamp = (e) => {
    pointerSeen = true;
    const r = desk.getBoundingClientRect();
    desk.style.setProperty('--x', (e.clientX - r.left) + 'px');
    desk.style.setProperty('--y', (e.clientY - r.top) + 'px');
  };
  hero?.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || (e.buttons && !hero.classList.contains('lit'))) moveLamp(e) });
  desk?.addEventListener('pointerdown', (e) => { if (!hero.classList.contains('lit')) moveLamp(e) });
  let noteT;
  const showSwitchNote = (on) => { const n = $('.switch-note'); if (!n) return; n.textContent = on ? 'lights on' : (touch ? 'lamp on. drag to look around' : 'lamp on. move your mouse'); n.classList.add('show'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('show'), 2200) };
  lightSwitch?.addEventListener('click', () => {
    const on = setLit(!hero.classList.contains('lit'));
    SFX.play('lamp');
    if (!on && !pointerSeen) setLamp(narrow() ? 166 : 420, narrow() ? 300 : 330);
    showSwitchNote(on);
  });
  setLamp(narrow() ? 166 : 420, narrow() ? 300 : 330);
  // lights start on, unless the visitor's device is in dark mode
  setLit(reduce || !matchMedia('(prefers-color-scheme: dark)').matches);

  /* ---------- seeded randomness, so the pile looks the same every visit ---------- */
  const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 };
  const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(SVG, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.append(n); return n };
  const gauss = (r) => (r() + r() + r() - 1.5) / 1.5;

  /* ---------- MacBook Neo keyboard: US layout, 14.5 key units wide ---------- */
  const keysHost = $('#keys');
  if (keysHost) {
    const U = 10, G = .8, rows = [
      [['esc', 1.5, 'sm'], ...Array.from({ length: 12 }, () => ['', 1]), ['', 1]],
      [['~', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['delete', 1.5, 'sm']],
      [['tab', 1.5, 'sm'], ...'QWERTYUIOP[]'.split('').map((c) => [c, 1]), ['\\', 1]],
      [['caps lock', 1.8, 'sm'], ...'ASDFGHJKL;\''.split('').map((c) => [c, 1]), ['return', 1.7, 'sm']],
      [['shift', 2.3, 'sm'], ...'ZXCVBNM,./'.split('').map((c) => [c, 1]), ['shift', 2.2, 'sm']],
      [['fn', 1, 'sm'], ['control', 1, 'sm'], ['option', 1, 'sm'], ['command', 1.25, 'sm'], ['', 5], ['command', 1.25, 'sm'], ['option', 1, 'sm'], ['◀', 1, 'sm'], ['arrows', 1], ['▶', 1, 'sm']]
    ];
    const svg = el('svg', { viewBox: `0 0 ${14.5 * U} ${6 * U}`, preserveAspectRatio: 'none' });
    const keyId = (label, ri, i) => label === '' ? (ri === 5 ? 'space' : ri === 0 && i === 13 ? 'power' : 'f' + i) : label === '◀' ? 'left' : label === '▶' ? 'right' : label.toLowerCase();
    rows.forEach((row, ri) => {
      let x = 0; const y = ri * U;
      row.forEach(([label, w, cls], i) => {
        const g = el('g', { class: 'key', 'data-key': label === 'arrows' ? 'updown' : keyId(label, ri, i) }, svg);
        if (label === 'arrows') {
          el('rect', { class: 'k', x: x + G / 2, y: y + G / 2, width: w * U - G, height: U / 2 - G * .75, rx: 1.1 }, g);
          el('rect', { class: 'k', x: x + G / 2, y: y + U / 2 + G / 4, width: w * U - G, height: U / 2 - G * .75, rx: 1.1 }, g);
          el('text', { class: 'kl sm', x: x + U / 2, y: y + U / 4 }, g).textContent = '▲';
          el('text', { class: 'kl sm', x: x + U / 2, y: y + U * .75 }, g).textContent = '▼';
        } else {
          const half = (label === '◀' || label === '▶');
          el('rect', { class: 'k', x: x + G / 2, y: y + (half ? U / 2 + G / 4 : G / 2), width: w * U - G, height: half ? U / 2 - G * .75 : U - G, rx: 1.1 }, g);
          if (label) {
            const t = el('text', { class: 'kl' + (cls ? ' ' + cls : ''), x: cls ? x + 1.8 : x + (w * U) / 2, y: half ? y + U * .75 : (cls ? y + U - 2.4 : y + U / 2) }, g);
            if (cls) t.setAttribute('style', half ? '' : 'text-anchor:start');
            t.textContent = label;
          }
        }
        x += w * U;
      });
    });
    keysHost.append(svg);
    svg.addEventListener('click', (e) => { const g = e.target.closest('.key'); if (g) pressKey(g.dataset.key, g, e) });
  }


  /* ---------- the Tinsel pile ---------- */
  const COLORS = ['#ff4b3e', '#ffb703', '#2ec46d', '#3a86ff', '#ff5fa2', '#ff7b00'];
  const drawLights = (svg) => {
    const r = rng(42), pts = [];
    // a loose coil that wanders: three-and-a-bit loops with drifting radius
    for (let t = 0; t <= Math.PI * 2 * 3.2; t += .12) {
      const cx = 100 + 9 * Math.sin(t * .45), cy = 92 + 7 * Math.cos(t * .6);
      const rad = 58 + 13 * Math.sin(1.7 * t + 1) + 6 * Math.sin(4.3 * t);
      pts.push([cx + rad * Math.cos(t), cy + rad * .82 * Math.sin(t)]);
    }
    const lead = [[6, 176], [20, 162], [34, 150], [pts[0][0], pts[0][1]]];
    const tail = [[pts.at(-1)[0] + 14, pts.at(-1)[1] - 6], [192, 30], [198, 14]];
    const all = [...lead.slice(0, -1), ...pts, ...tail];
    let d = `M${all[0][0]} ${all[0][1]}`;
    for (let i = 1; i < all.length - 1; i++) { const [x0, y0] = all[i], [x1, y1] = all[i + 1]; d += ` Q${x0} ${y0} ${(x0 + x1) / 2} ${(y0 + y1) / 2}` }
    el('path', { d, fill: 'none', stroke: '#1d2617', 'stroke-width': 2.1, 'stroke-linecap': 'round' }, svg);
    el('path', { d, fill: 'none', stroke: '#46573a', 'stroke-width': .6, 'stroke-linecap': 'round', transform: 'translate(-.4 -.4)' }, svg);
    // plug at the loose end (Tinsel has plugs too)
    const plug = el('g', { transform: 'translate(6 176) rotate(-40)' }, svg);
    el('rect', { x: -5, y: -3, width: 10, height: 13, rx: 2, fill: '#20281b' }, plug);
    el('rect', { x: -3, y: -8, width: 1.6, height: 6, fill: '#c9cdd2' }, plug); el('rect', { x: 1.4, y: -8, width: 1.6, height: 6, fill: '#c9cdd2' }, plug);
    // bulbs along the coil, alternating sides, a little crooked
    const bulbs = el('g', {}, svg);
    let acc = 0, side = 1, n = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      acc += Math.hypot(x1 - x0, y1 - y0);
      if (acc < 13) continue;
      acc = 0; side *= -1; n++;
      const ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI + 90 * side + (r() - .5) * 50;
      const c = COLORS[n % COLORS.length];
      const g = el('g', { transform: `translate(${x1} ${y1}) rotate(${ang})` }, bulbs);
      el('rect', { x: -2.3, y: 0, width: 4.6, height: 5, rx: 1, fill: '#24301d' }, g);
      el('path', { d: 'M-2.6 4.6 C -4.2 8, -4 13.6, 0 15.6 C 4 13.6, 4.2 8, 2.6 4.6 Z', fill: c, 'fill-opacity': .82, stroke: 'rgba(0,0,0,.25)', 'stroke-width': .3, class: 'bulb' }, g);
      el('path', { d: 'M-1.4 6.5 C -2.2 9, -2 11.5, -.6 13', fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': .7, 'stroke-linecap': 'round' }, g);
    }
  };
  const LEAF = 'M0 -1 L.18 -.55 L.55 -.72 L.45 -.32 L.95 -.22 L.6 .05 L.72 .38 L.3 .25 L.08 .55 L.04 1 L-.04 1 L-.08 .55 L-.3 .25 L-.72 .38 L-.6 .05 L-.95 -.22 L-.45 -.32 L-.55 -.72 L-.18 -.55 Z';
  const drawLeaves = (svg) => {
    const r = rng(7), cols = ['#c2410c', '#ea580c', '#d97706', '#b91c1c', '#a16207', '#9a3412', '#ca8a04', '#7c2d12'];
    for (let i = 0; i < 30; i++) {
      const x = 100 + gauss(r) * 52, y = 90 + gauss(r) * 40, s = 26 + r() * 16, rot = r() * 360, c = cols[Math.floor(r() * cols.length)];
      const g = el('g', { class: 'leaf' }, el('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` }, svg));
      g.style.setProperty('--dx', ((r() - .5) * 3).toFixed(2) + 'px'); g.style.setProperty('--dy', ((r() - .5) * 2.4).toFixed(2) + 'px'); g.style.setProperty('--dr', ((r() - .5) * 120).toFixed(0) + 'deg');
      el('path', { d: LEAF, fill: c, stroke: 'rgba(0,0,0,.25)', 'stroke-width': .03 }, g);
      el('path', { d: 'M0 1 L0 -.9 M0 .2 L.6 -.15 M0 .2 L-.6 -.15 M0 .45 L.45 .3 M0 .45 L-.45 .3', stroke: 'rgba(255,220,160,.45)', 'stroke-width': .035, fill: 'none' }, g);
    }
  };
  const drawRain = (svg) => {
    const r = rng(3), defs = el('defs', {}, svg), lg = el('radialGradient', { id: 'drop', cx: '.35', cy: '.3' }, defs);
    el('stop', { offset: 0, 'stop-color': 'rgba(255,255,255,.9)' }, lg); el('stop', { offset: .35, 'stop-color': 'rgba(190,215,235,.35)' }, lg); el('stop', { offset: 1, 'stop-color': 'rgba(60,90,120,.35)' }, lg);
    for (let i = 0; i < 38; i++) { const x = 100 + gauss(r) * 70, y = 92 + gauss(r) * 55, s = 2 + r() * 5; el('ellipse', { cx: x, cy: y, rx: s, ry: s * (.8 + r() * .3), fill: 'url(#drop)', stroke: 'rgba(40,60,80,.25)', 'stroke-width': .4 }, svg) }
    const boat = el('g', { transform: 'translate(96 96) rotate(-12)' }, svg);
    el('path', { d: 'M-40 0 L40 0 L28 16 L-28 16 Z', fill: '#f4efe4', stroke: '#c9c0ad', 'stroke-width': .8 }, boat);
    el('path', { d: 'M-18 0 L0 -30 L18 0 Z', fill: '#fbf7ee', stroke: '#c9c0ad', 'stroke-width': .8 }, boat);
    el('path', { d: 'M0 -30 L0 0', stroke: '#d8cfbc', 'stroke-width': .6 }, boat);
  };
  const drawBall = (svg) => {
    const g = el('g', { transform: 'translate(100 90) scale(1.4)' }, svg), cols = ['#ef4444', '#fafafa', '#3b82f6', '#fafafa', '#facc15', '#fafafa'];
    for (let i = 0; i < 6; i++) { const a0 = i * 60 * Math.PI / 180, a1 = (i + 1) * 60 * Math.PI / 180; el('path', { d: `M0 0 L${50 * Math.cos(a0)} ${50 * Math.sin(a0)} A50 50 0 0 1 ${50 * Math.cos(a1)} ${50 * Math.sin(a1)} Z`, fill: cols[i] }, g) }
    el('circle', { r: 9, fill: '#fafafa', stroke: 'rgba(0,0,0,.12)' }, g);
    el('circle', { r: 50, fill: 'none', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1 }, g);
    el('ellipse', { cx: -18, cy: -22, rx: 16, ry: 8, fill: 'rgba(255,255,255,.45)', transform: 'rotate(-35 -18 -22)' }, g);
  };
  const SEASONS = {
    winter: ['lights', drawLights, 'Holiday lights for your Mac or PC: bulbs along the menu bar and Dock (or the Windows taskbar), snow that settles on your windows, and lights that dance to your music. These ones are still unplugged.'],
    fall: ['leaves', drawLeaves, 'Tinsel is a holiday app, so this time of year the desk gets a pile of leaves instead. Click the pile again to kick it.'],
    spring: ['rain', drawRain, 'Too early for holiday lights, so the desk is catching rain. Tinsel\'s weather mode does something similar on your Mac.'],
    summer: ['ball', drawBall, 'No holiday lights in July. Have a beach ball instead. Click it.']
  };
  const seasonFor = (d) => { const m = d.getMonth(); return m >= 10 || m === 0 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall' };
  const pile = $('#seasonal');
  let season;
  const setSeason = (name) => {
    if (!pile || !SEASONS[name]) return false;
    season = name;
    const [cls, draw] = SEASONS[name];
    pile.className = 'o seasonal ' + cls;
    $('svg', pile)?.remove();
    const svg = el('svg', { viewBox: '0 0 200 180', 'aria-hidden': 'true' });
    draw(svg); pile.append(svg);
    return true;
  };
  const qs = new URLSearchParams(location.search).get('season');
  setSeason(SEASONS[qs] ? qs : seasonFor(new Date()));

  /* ---------- desk objects ---------- */
  const facts = [
    ['20', 'Natural 20: I taught device repair to people outside the US.'],
    ['17', 'I spent seven years at iFixit.'],
    ['14', 'I 3D-print miniatures for my D&D table.'],
    ['11', 'I wrote a D&D adventure called "A Most Potent Brew".'],
    ['19', 'I made an interactive fiction game, The Institute of Hidden Research.'],
    ['16', 'I built a game that asks whether a photo shows hot dogs or legs.'],
    ['12', 'I hold two Apple certifications.'],
    ['9', 'This website has a terminal. Press ~ to open it.']
  ];
  const roll = () => {
    const [n, f] = facts[Math.floor(Math.random() * facts.length)];
    $$('.d20n').forEach((t) => (t.textContent = n));
    const d = $('.o.d20');
    if (d && !reduce && d.animate) {
      const k = mmPx(), cs = getComputedStyle(d);
      const ph = narrow(), xv = ph ? '--px' : '--x', yv = ph ? '--py' : '--y';
      const x0 = parseFloat(cs.getPropertyValue(xv)) || 196, y0 = parseFloat(cs.getPropertyValue(yv)) || 330;
      const box = ph ? [150, 300, 660, 712] : [150, 238, 300, 420];
      const x1 = Math.min(box[1], Math.max(box[0], x0 + (Math.random() - .5) * 120)), y1 = Math.min(box[3], Math.max(box[2], y0 + (Math.random() - .5) * 90));
      const dx = (x1 - x0) * k, dy = (y1 - y0) * k, spin = 540 + Math.random() * 540, r0 = parseFloat(cs.getPropertyValue(ph ? '--pr' : '--r')) || 0;
      d.animate([
        { transform: `translate(0,0) rotate(${r0}deg) scale(1)` },
        { transform: `translate(${dx * .35}px, ${dy * .35 - 18}px) rotate(${r0 + spin * .45}deg) scale(1.18)`, offset: .3 },
        { transform: `translate(${dx * .7}px, ${dy * .7}px) rotate(${r0 + spin * .8}deg) scale(1)`, offset: .58 },
        { transform: `translate(${dx * .88}px, ${dy * .88 - 6}px) rotate(${r0 + spin * .94}deg) scale(1.06)`, offset: .78 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${r0 + spin}deg) scale(1)` }
      ], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => {
        const rr = Math.round(Math.random() * 60 - 30) + 'deg';
        d.style.setProperty(xv, x1.toFixed(1)); d.style.setProperty(yv, y1.toFixed(1)); d.style.setProperty(ph ? '--pr' : '--r', rr);
      };
    }
    return `You rolled a ${n}. ${f}`;
  };
  const K = {
    guide: ['App · iPhone Duo', 'The Guide to Everything', 'Wikipedia, retold by someone with opinions. Built in Swift for the two screens of the iPhone Duo, and it runs on any iPhone. Free on the App Store.', ['Get it on the App Store ↗', 'https://apps.apple.com/app/id6820850006']],
    veritas: ['Web + iPhone', 'Veritas Village', 'The portal that runs our homeschool co-op: enrollment, Stripe dues, e-signatures, messages, teaching shifts and push notifications.', ['veritasvillage.org ↗', 'https://veritasvillage.org']],
    tools: ['Skills', 'Tools of the trade', 'Microsoft 365, Entra ID, Intune, Apple Business Manager, Jamf, PowerShell, Python, SQL, Swift, React, Supabase, Cloudflare and Stripe.', ['See my experience ↓', '#experience']],
    sd: ['Storage · 15+ years', 'SAM DYATT', 'Seven years at iFixit, then IT for the Better Business Bureau, AMBA, Easy Tiger and Innovative Computing Systems, where I support 65+ law firms.', ['Read the whole card ↓', '#experience']],
    mini: ['Interests', 'A wizard I printed', 'I run tabletop games, write adventures and 3D-print the miniatures. She has better stats than I do.', null],
    hire: ['Work with me', "Let's talk", 'Apps, AI workshops, or IT help for small teams. The first 20-minute call is free.', ['Book a call ↗', CAL]],
    bottle: ['On the desk', 'Owala FreeSip', "Teal and lime, 32 oz. I don't drink coffee, so this bottle does a lot of the work.", null],
    tardis: ['On the desk', 'TARDIS', "A little blue box that's bigger on the inside.", null],
    ipod: ['App · 2003 edition', 'The Guide to Everything', 'In 2003 it would have been a stack of text files in the iPod\'s Notes folder. Today it\'s Wikipedia retold in one dry voice, built for the iPhone Duo and free on the App Store.', ['Get it on the App Store ↗', 'https://apps.apple.com/app/id6820850006']],
    tinsel03: ['App · 2003 edition', 'Tinsel', 'Holiday lights and snow for your desktop. In 2003 it would have come on a burned CD. Now it\'s a free download for Mac, and on the Microsoft Store for Windows.', ['gettinsel.app ↗', 'https://gettinsel.app']],
    nalgene: ['2003 · on the desk', 'Nalgene', 'The Owala\'s ancestor. 32 oz, covered in stickers, never once dishwasher safe.', null],
    cd: ['2003 · on the desk', "mix '03", 'Burned in iTunes 4, labeled in Sharpie, and already scratched from living on the passenger seat.', null],
    note: ['A note on the desk', 'psst', 'This site has a terminal. Press ~ on your keyboard, or tap the >_ button up top, then type help.', null]
  };
  const info = $('.info');
  const showInfo = (s, h, p, link) => {
    if (!info) return;
    $('small', info).textContent = s; $('h3', info).textContent = h; $('p', info).textContent = p;
    const a = $('a', info);
    if (link) { a.textContent = link[0]; a.href = link[1]; a.target = link[1].startsWith('http') ? '_blank' : ''; a.rel = 'noopener'; a.hidden = false } else a.hidden = true;
    info.classList.add('show');
  };
  /* the TARDIS: a trip to 2003 and back. white iBook, Panther, an iPod, a mix CD */
  let y2k = document.documentElement.classList.contains('y2k'), ttBusy = false;
  const timeTravel = (o = $('.o.tardis')) => {
    if (ttBusy) return;
    const go = !y2k, root = document.documentElement, d = $('#display');
    const land = () => {
      y2k = go; root.classList.toggle('y2k', go);
      try { sessionStorage.setItem('era', go ? '2003' : 'now') } catch {}
      if (typeof setYear === 'function') setYear();
      if (d) { d.classList.remove('booting'); if (go) { void d.offsetWidth; d.classList.add('booting'); setTimeout(() => SFX.play('chime'), 350) } }
      showInfo(go ? 'TARDIS · destination 2003' : 'TARDIS · destination today', go ? "It's 2003" : 'Back in 2026',
        go ? 'A Blueberry iBook running Panther, The Guide on an iPod, Tinsel on a burned CD, and the whole site as it would have looked. Everything still links where it should. Click the TARDIS to come home.' : 'Everything is back where it was. The TARDIS will take you to 2003 again whenever you like.', null);
    };
    if (reduce) return land();
    ttBusy = true; SFX.play('tardis');
    o?.classList.remove('vworp'); void o?.offsetWidth; o?.classList.add('vworp');
    const dir = go ? 'rtl' : 'ltr';
    const c = document.createElement('div');
    c.className = 'tt-curtain ' + dir; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<div class="tt-vortex"></div><svg class="tt-box" viewBox="-6 -8 76 132"><use href="#tardis"/></svg>';
    document.body.append(c);
    setTimeout(land, 820);
    setTimeout(() => { c.remove(); ttBusy = false }, 1750);
  };
  const activate = (o) => {
    const k = o.dataset.k;
    if (k === 'dice') return showInfo('d20', 'Roll for a fact', roll(), null);
    if (k === 'note') openTerm();
    if (k === 'veritas') return openNotebook();
    if (k === 'sd') o.classList.toggle('eject');
    if (k === 'tardis') return timeTravel(o);
    if (k === 'tinsel') {
      const shown = info.classList.contains('show') && $('h3', info).textContent === 'Tinsel';
      if (shown) {
                if (season === 'fall') o.classList.toggle('scatter');
        if (season === 'summer') { o.classList.remove('bounce'); void o.offsetWidth; o.classList.add('bounce') }
      }
      return showInfo('App · Mac + Windows', 'Tinsel', SEASONS[season][2], ['gettinsel.app ↗', 'https://gettinsel.app']);
    }
    showInfo(...K[k]);
  };
  $$('[data-k]').forEach((o) => {
    o.addEventListener('click', () => activate(o));
    if (o.tagName !== 'BUTTON') o.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(o) } });
  });
  $('.info .x')?.addEventListener('click', () => info.classList.remove('show'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') info?.classList.remove('show') });


  /* ---------- 2003 iPod: the click wheel scrolls the Notes, the centre button opens one, MENU goes back ---------- */
  (() => {
    const pod = $('.o.ipod'); if (!pod) return;
    const svgEl = $('svg', pod), list = $('.ip-list', pod), title = $('.ip-title', pod), wheel = $('.ip-wheel', pod);
    if (!list || !wheel) return;
    const NOTES = [
      ['Octopus', ['Three hearts, blue blood,', 'and eight arms that each', 'think for themselves.', 'Mostly harmless.']],
      ['Tokyo', ['Thirty-seven million', 'people. The trains leave', 'on time. You will not.']],
      ['Towels', ['The single most useful', 'thing a traveller can', 'carry. Bring one.']],
      ['Tea', ['Leaves in hot water.', 'Empires were built on it.', 'Milk is a matter of', 'some controversy.']],
      ['Everything else', ['Too much for an iPod.', 'The full Guide is on', 'the iPhone now. Press', 'the centre button.']]
    ];
    let sel = 0, open = -1;
    const el = (tag, attrs, txt) => { const n = document.createElementNS(SVG, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (txt != null) n.textContent = txt; return n };
    const draw = () => {
      list.replaceChildren();
      if (open < 0) {
        title.textContent = 'The Guide';
        NOTES.forEach(([name], i) => {
          const y = 15.4 + i * 5.2, on = i === sel;
          if (on) list.append(el('rect', { x: 8.5, y, width: 45, height: 5, fill: '#26302d' }));
          list.append(el('text', { x: 11, y: y + 3.7, 'font-size': 3.3, fill: on ? '#cfd9d6' : '#26302d' }, name));
          if (i < NOTES.length - 1) list.append(el('text', { x: 51, y: y + 3.7, 'font-size': 3.3, 'text-anchor': 'end', fill: on ? '#cfd9d6' : '#26302d' }, '\u203A'));
        });
      } else {
        title.textContent = NOTES[open][0];
        NOTES[open][1].forEach((line, i) => list.append(el('text', { x: 10.5, y: 19.6 + i * 4.6, 'font-size': 2.9, fill: '#26302d' }, line)));
      }
    };
    const move = (d) => { if (open >= 0) return; const n = Math.max(0, Math.min(NOTES.length - 1, sel + d)); if (n !== sel) { sel = n; draw(); SFX.play('tick') } };
    const press = () => { SFX.play('tick'); if (open >= 0) { if (open === NOTES.length - 1) return showInfo(...K.ipod); return } open = sel; draw() };
    const back = () => { SFX.play('tick'); if (open >= 0) { open = -1; draw() } };
    const flash = (n) => { n.classList.add('down'); setTimeout(() => n.classList.remove('down'), 140) };
    // the wheel: drag round it; ~26 degrees per step, clockwise goes down
    let last = null, acc = 0;
    const ang = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI };
    wheel.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); last = ang(e); acc = 0; try { wheel.setPointerCapture(e.pointerId) } catch {} });
    wheel.addEventListener('pointermove', (e) => { if (last == null) return; const a = ang(e); let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a; acc += d; while (Math.abs(acc) >= 26) { const s = Math.sign(acc); move(s); acc -= s * 26 } });
    const end = () => { last = null };
    wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
    // mouse wheel / trackpad scroll over the click wheel works too
    let wacc = 0;
    wheel.addEventListener('wheel', (e) => { e.preventDefault(); wacc += e.deltaY; while (Math.abs(wacc) >= 40) { const s = Math.sign(wacc); move(s); wacc -= s * 40 } }, { passive: false });
    svgEl.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('.ip-center')) { e.stopPropagation(); flash(t); press() }
      else if (t.closest('.ip-wheel')) e.stopPropagation();
      else if (t.closest('[data-ipk]')) { e.stopPropagation(); flash(t); const k = t.dataset.ipk; if (k === 'menu') back(); if (k === 'prev') move(-1); if (k === 'next') move(1); if (k === 'play') press() }
    });
    pod.addEventListener('keydown', (e) => {
      if (/^Arrow|^Backspace$/.test(e.key)) e.stopPropagation();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); e.key === 'ArrowDown' ? move(1) : press() }
      if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
      if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); back() }
    });
    pod.setAttribute('aria-label', 'iPod with The Guide in Notes. Turn the click wheel or use the arrow keys to browse.');
    draw();
  })();
  /* ---------- the laptop's desktop: windows, icons and tinsel.app ---------- */
  const heroWin = $('#herowin'), resumeWin = $('#resumewin'), disp = $('#display');
  const closeWin = (w) => { w.classList.add('min'); setTimeout(() => { if (w !== heroWin) w.hidden = true }, 320) };
  let zTop = 3;
  const front = (w) => { w.style.zIndex = ++zTop };
  const openWin = (w) => { w.hidden = false; front(w); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.remove('min'))) };
  $$('.window').forEach((w) => w.addEventListener('pointerdown', () => front(w)));
  $$('.window .tl').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const w = b.closest('.window');
    if (b.dataset.win === 'zoom') w.classList.toggle('zoom'); else closeWin(w);
  }));
  const buildXmas = () => {
    const host = $('.xmas-lights'); if (!host || host.firstChild) return;
    const svg = el('svg', { viewBox: '0 0 300 14', preserveAspectRatio: 'none' }), cols = ['#ff4b3e', '#ffb703', '#2ec46d', '#3a86ff', '#ff5fa2'];
    el('path', { d: 'M0 2 ' + Array.from({ length: 20 }, (_, i) => `Q${i * 15 + 7.5} 7 ${(i + 1) * 15} 2`).join(' '), fill: 'none', stroke: '#1d2617', 'stroke-width': .8 }, svg);
    for (let i = 0; i < 20; i++) { const c = cols[i % 5], b = el('ellipse', { class: 'xb', cx: i * 15 + 7.5, cy: 7.5, rx: 1.8, ry: 3, fill: c }, svg); b.style.filter = `drop-shadow(0 0 2px ${c})`; b.style.animationDelay = (i % 4) * .4 + 's' }
    host.append(svg);
    const snow = $('.xmas-snow');
    for (let i = 0; i < 40; i++) { const f = document.createElement('i'); f.style.left = Math.random() * 100 + '%'; f.style.animationDuration = 4 + Math.random() * 5 + 's'; f.style.animationDelay = -Math.random() * 8 + 's'; f.style.setProperty('--drift', (Math.random() * 30 - 15) + 'px'); const sz = 2 + Math.random() * 3; f.style.width = f.style.height = sz + 'px'; snow.append(f) }
  };
  const setXmas = (on) => { buildXmas(); disp?.classList.toggle('xmas-on', on); $('[data-open="tinsel"]')?.classList.toggle('sel', on); return on };
  $$('.desk-icons .icon').forEach((ic) => ic.addEventListener('click', () => {
    const what = ic.dataset.open;
    if (what === 'hero') openWin(heroWin);
    if (what === 'resume') { loadResume(); openWin(resumeWin) }
    if (what === 'tinsel') setXmas(!disp.classList.contains('xmas-on'));
  }));

  try { localStorage.removeItem('sd-vault') } catch {}
  /* ---------- drag the SD card logo into the laptop and it mounts ---------- */
  const sdWin = $('#sdwin'), sdVol = $('#sdvol'), logoEl = $('.site-header .logo');
  if (sdVol) $('.desk-icons')?.prepend(sdVol);
  const mountSD = () => { if (sdVol.hidden) { sdVol.hidden = false; FX.toast('SAM DYATT mounted') } openWin(sdWin) };
  sdVol?.addEventListener('click', () => openWin(sdWin));
  sdWin?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sd]'); if (!b) return;
    if (b.dataset.sd === 'resume') { loadResume(); openWin(resumeWin) }
    if (b.dataset.sd === 'veritas') openNotebook();
  });
  if (logoEl) {
    let drag = null, ghost = null, moved = false;
    const lap = () => $('.macbook');
    const overLap = (x, y) => { const r = lap()?.getBoundingClientRect(); return r && x > r.left && x < r.right && y > r.top && y < r.bottom };
    logoEl.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false });
    addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      if (!moved) { moved = true; document.documentElement.classList.add('sd-dragging'); getSelection()?.removeAllRanges(); ghost = document.createElement('div'); ghost.className = 'sd-ghost'; ghost.innerHTML = '<svg viewBox="0 0 80 100"><use href="#sdlogo"/></svg>'; document.body.append(ghost); try { logoEl.setPointerCapture(drag.id) } catch {} }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      const o = overLap(e.clientX, e.clientY); ghost.classList.toggle('over', o); lap()?.classList.toggle('sd-target', o);
    });
    const drop = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null; lap()?.classList.remove('sd-target'); document.documentElement.classList.remove('sd-dragging');
      if (!moved) return;
      const g = ghost; ghost = null;
      if (overLap(e.clientX, e.clientY)) {
        const r = lap().getBoundingClientRect();
        g.classList.add('in'); g.style.left = r.left + 'px'; g.style.top = (r.top + r.height * .7) + 'px';
        setTimeout(() => { g.remove(); mountSD() }, 650);
      } else g.remove();
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    logoEl.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false } });
    logoEl.addEventListener('dragstart', (e) => e.preventDefault());
  }


  /* ---------- the Dock ---------- */
  const safariWin = $('#safariwin'), fan = $('#stackfan');
  const bounce = (b) => { b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce') };
  $$('.dock-icon').forEach((b) => b.addEventListener('click', () => {
    const what = b.dataset.dock;
    if (what !== 'stack') fan.hidden = true;
    if (what === 'finder') { closeWin(heroWin); closeWin(resumeWin); closeWin(safariWin); FX.toast('Finder: hero.txt, resume.doc, tinsel.app') }
    if (what === 'safari') {
      bounce(b); openWin(safariWin);
    }
    if (what === 'stack') fan.hidden = !fan.hidden;
    if (what === 'mail') location.href = 'mailto:sam@samdyatt.com';
    if (what === 'ical') { bounce(b); window.open(CAL, '_blank', 'noopener') }
    if (what === 'terminal') openTerm();
    if (what === 'trash') FX.toast('The Trash is empty. Nothing on this desk gets thrown away.');
  }));
  $$('[data-fan]').forEach((b) => b.addEventListener('click', () => {
    fan.hidden = true;
    const what = b.dataset.fan;
    if (what === 'hero') openWin(heroWin);
    if (what === 'resume') { loadResume(); openWin(resumeWin) }
    if (what === 'tinsel') setXmas(!disp.classList.contains('xmas-on'));
  }));

  /* ---------- on-screen effects ---------- */
  const fx = $('#fx'), keycast = $('#keycast');
  let fxTimer;
  const clearFx = () => { clearTimeout(fxTimer); if (fx) fx.innerHTML = '' };
  const showFx = (node, ms = 5000) => { clearFx(); fx.append(node); node.addEventListener('click', clearFx); if (ms) fxTimer = setTimeout(clearFx, ms) };
  const h = (html) => { const t = document.createElement('div'); t.innerHTML = html.trim(); return t.firstChild };
  const FX = {
    bees: () => showFx(h('<div class="gif-wrap"><img class="gif" src="https://i.giphy.com/media/p9K80E4y9LMGY/giphy.gif" alt="Oprah shouting BEES while bees fly everywhere"><small>via GIPHY</small></div>'), 6000),
    panic: () => showFx(h('<div class="panic">DON\'T<br>PANIC</div>'), 2600),
    quit: () => showFx(h('<div class="quit">It\'s now safe to turn off<br>your computer.</div>'), 2600),
    toast: (msg) => showFx(h(`<div class="toast">${msg}</div>`), 2200),
    matrix: () => {
      const c = document.createElement('canvas'); showFx(c, 6000);
      const r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height;
      const ctx = c.getContext('2d'), cols = Math.floor(c.width / 10), drops = Array(cols).fill(0).map(() => Math.random() * -40);
      const step = () => { if (!c.isConnected) return; ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#4dff88'; ctx.font = '10px monospace';
        drops.forEach((y, i) => { ctx.fillText('01SAMDYATT'[Math.floor(Math.random() * 10)], i * 10, y * 10); drops[i] = y * 10 > c.height && Math.random() > .97 ? 0 : y + 1 }); requestAnimationFrame(step) };
      step();
    },
    flip: () => disp.classList.toggle('flipped'),
    shake: () => { heroWin.classList.remove('shake'); void heroWin.offsetWidth; heroWin.classList.add('shake') }
  };
  const castKey = (k) => { if (!keycast) return; const sp = document.createElement('span'); sp.textContent = k.length > 1 ? k : k.toUpperCase(); keycast.append(sp); setTimeout(() => sp.remove(), 1200); while (keycast.children.length > 4) keycast.firstChild.remove() };
  const moveDie = (dx, dy) => { const d = $('.o.d20'); if (!d) return; const ph = narrow(), cs = getComputedStyle(d); const xv = ph ? '--px' : '--x', yv = ph ? '--py' : '--y'; d.style.setProperty(xv, (parseFloat(cs.getPropertyValue(xv)) + dx).toFixed(1)); d.style.setProperty(yv, (parseFloat(cs.getPropertyValue(yv)) + dy).toFixed(1)) };
  const confetti = () => {
    const c = document.createElement('canvas'); showFx(c, 3000);
    const r = c.getBoundingClientRect(); const w = c.width = r.width, hh = c.height = r.height, ctx = c.getContext('2d');
    const cols = ['#ff4b3e', '#ffb703', '#2ec46d', '#3a86ff', '#ff5fa2', '#fff'];
    const ps = Array.from({ length: 110 }, () => ({ x: w / 2, y: hh * .55, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, r: Math.random() * 6, c: cols[Math.floor(Math.random() * 6)], s: 2 + Math.random() * 4 }));
    const step = () => { if (!c.isConnected) return; ctx.clearRect(0, 0, w, hh); ps.forEach((p) => { p.vy += .25; p.x += p.vx; p.y += p.vy; p.r += .2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore() }); requestAnimationFrame(step) };
    step();
  };
  const notif = (from, msg) => showFx(h(`<div class="notif"><b>${from}</b>${msg}</div>`), 4000);
  let bright = 1;
  const setBright = (d) => { bright = Math.min(1.4, Math.max(.25, bright + d)); disp.style.filter = `brightness(${bright})`; FX.toast(`brightness ${'▮'.repeat(Math.round(bright * 8))}`) };
  const KEYS2 = {
    k: () => showFx(h('<div class="gif-wrap"><img class="gif" src="https://i.giphy.com/media/vFtWp05vBYnMQ/giphy.gif" alt="Keyboard Cat playing a keyboard"><small>via GIPHY · Internet Cat Video Festival</small></div>'), 6500),
    c: confetti, return: confetti, y: () => { confetti(); FX.toast('yay!') },
    a: () => showFx(h('<div class="plane"><span class="banner">HIRE SAM · sam@samdyatt.com</span><span class="rope"></span><span class="craft">✈️</span></div>'), 4600),
    i: () => showFx(h('<div class="about"><svg class="sd" viewBox="0 0 80 100"><use href="#sdlogo"/></svg><b>Sam Dyatt</b>Leander, TX edition, 2010 to present<dl><dt>Processor</dt><dd>15+ years of IT</dd><dt>Memory</dt><dd>65+ law firms</dd><dt>Graphics</dt><dd>holiday lights (all year)</dd><dt>Storage</dt><dd>one SD card</dd><dt>Serial</dt><dd>HIRE-SAM-2026</dd></dl></div>'), 6000),
    o: () => { const n = h('<div class="bsod"><div class="big">:(</div>Your laptop ran into a problem and needs to restart. We\'re just collecting some error info, and then we\'ll restart for you.<br><br><span class="pct">0</span>% complete</div>'); showFx(n, 0); let pc = 0; const t = setInterval(() => { pc += 7 + Math.floor(Math.random() * 12); if (!n.isConnected) return clearInterval(t); if (pc >= 100) { clearInterval(t); clearFx(); FX.toast('just kidding. it never crashed.') } else n.querySelector('.pct').textContent = pc }, 300) },
    z: () => showFx(h('<div class="sleep"><span>zzz… click to wake</span></div>'), 0),
    v: () => showFx(h('<div class="vacation">out of office<small>back tomorrow. probably.</small></div>'), 3500),
    u: () => notif('Messages · Sam', 'u up? want to build something?'),
    n: () => showFx(h('<div class="rainbow"></div>'), 2300),
    j: () => $$('.o').forEach((o, i) => setTimeout(() => { o.classList.remove('hop'); void o.offsetWidth; o.classList.add('hop') }, i * 40)),
    e: () => { if (sdVol && !sdVol.hidden) { sdVol.hidden = true; sdWin.hidden = true; FX.toast('SAM DYATT ejected. drag the logo back in any time') } else FX.toast('nothing to eject. try dragging the SD card logo onto the laptop') },
    x: () => { closeWin(heroWin); closeWin(resumeWin); clearFx() },
    tab: () => { if (!resumeWin.hidden && !resumeWin.classList.contains('min')) { closeWin(resumeWin); openWin(heroWin) } else { loadResume(); openWin(resumeWin) } },
    'caps lock': () => disp.classList.toggle('caps'), shift: () => disp.classList.toggle('caps'),
    delete: () => { FX.shake(); FX.toast('nothing gets deleted here.') },
    command: () => FX.toast('⌘Q won\'t save you.'), option: () => FX.toast('options: hire sam, hire sam, or hire sam.'),
    control: () => FX.toast('you are not in control. the lamp is.'), fn: () => FX.toast('fn fact: ' + facts[Math.floor(Math.random() * facts.length)][1]),
    left: () => moveDie(-12, 0), right: () => moveDie(12, 0), up: () => moveDie(0, -12), down: () => moveDie(0, 12),
    f1: () => setBright(-.15), f2: () => setBright(.15), f3: () => { openWin(heroWin); loadResume(); openWin(resumeWin) }, f4: () => openTerm(),
    f5: () => FX.toast('🎙 say "hire sam"'), f6: () => notif('Focus', 'Do Not Disturb is on. Sam is building something.'),
    f7: () => FX.toast('⏮ previous: hot dogs or legs?'), f8: () => FX.toast('⏯ now playing: the sound of a mechanical keyboard'), f9: () => FX.toast('⏭ next: more hot dogs'),
    f10: () => FX.toast('🔇 muted'), f11: () => FX.toast('🔉 volume 10'), f12: () => FX.toast('🔊 volume 11. this one goes to 11.'),
    power: () => disp.classList.toggle('off')
  };
  '123456789'.split('').forEach((n) => (KEYS2[n] = () => { $$('.d20n').forEach((t) => (t.textContent = n)); FX.toast(`you set the die to ${n}. bold.`) }));
  KEYS2['0'] = () => { $$('.d20n').forEach((t) => (t.textContent = '20')); FX.toast('natural 20. obviously.') };
  const KEYS = {
    '~': () => openTerm(), b: FX.bees, p: FX.panic, q: FX.quit, m: FX.matrix, f: FX.flip, space: FX.shake,
    d: () => { showInfo('d20', 'Roll for a fact', roll(), null) }, l: () => lightSwitch.click(), t: () => setXmas(!disp.classList.contains('xmas-on')),
    h: () => openWin(heroWin), r: () => { loadResume(); openWin(resumeWin) }, g: () => setFold(!duoEl.classList.contains('folded')), esc: () => { clearFx(); closeTerm(); disp.classList.remove('off') },
    w: () => FX.toast('hi. this keyboard works. try b, m, p, q, f.'), s: () => setSeason(['winter', 'spring', 'summer', 'fall'][(['winter', 'spring', 'summer', 'fall'].indexOf(season) + 1) % 4])
  };
  Object.assign(KEYS, KEYS2);
  function pressKey(k, g, ev) {
    SFX.play('key');
    if (k === 'updown' && g && ev) { const r = g.getBoundingClientRect(); k = ev.clientY < r.top + r.height / 2 ? 'up' : 'down' }
    if (g) { g.classList.add('down'); setTimeout(() => g.classList.remove('down'), 140) }
    castKey({ space: '␣', left: '←', right: '→', up: '↑', down: '↓', return: '⏎', delete: '⌫', tab: '⇥', shift: '⇧', command: '⌘', option: '⌥', control: '⌃', 'caps lock': '⇪', power: '⏻' }[k] || k);
    KEYS[k]?.();
  }

  /* ---------- AirDrop the résumé ---------- */
  const airdrop = $('#airdrop'), adDevice = $('#ad-device');
  const frame = $('.doc-frame');
  const NEST = parseInt(new URLSearchParams(location.search).get('nest'), 10) || 0;
  const loadResume = () => { if (frame && !frame.src) frame.src = frame.dataset.src + '&nest=' + NEST };
  $('#share')?.addEventListener('click', () => { airdrop.hidden = false; airdrop.classList.remove('sending', 'sent'); $('.ad-status').textContent = 'Tap to receive' });
  $('#ad-cancel')?.addEventListener('click', () => (airdrop.hidden = true));
  adDevice?.addEventListener('click', () => {
    if (airdrop.classList.contains('sending')) return;
    airdrop.classList.add('sending'); $('.ad-status').textContent = 'Sending…';
    setTimeout(() => {
      airdrop.classList.add('sent'); $('.ad-status').textContent = 'Received';
      const a = document.createElement('a'); a.href = '/sam-dyatt-resume.pdf'; a.download = 'sam-dyatt-resume.pdf'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => (airdrop.hidden = true), 1400);
    }, 1350);
  });

  /* ---------- Konami code (↑ ↑ ↓ ↓ ← → ← → B A): snow day ---------- */
  let snowT, wasLit, snowRaf;
  const snowDay = () => {
    if (hero.classList.contains('snowday')) return 'it is already snowing.';
    wasLit = hero.classList.contains('lit');
    if (season !== 'winter') setSeason('winter');
    setLit(false); setXmas(true); hero.classList.add('snowday');
    if (!reduce) {
      const c = document.createElement('canvas'); c.className = 'snowfall'; desk.append(c);
      const w = c.width = desk.offsetWidth, hgt = c.height = desk.offsetHeight, ctx = c.getContext('2d');
      const flakes = Array.from({ length: Math.round(w / 6) }, () => ({ x: Math.random() * w, y: Math.random() * -hgt, r: .8 + Math.random() * 2.4, v: .4 + Math.random() * 1.1, s: Math.random() * 6 }));
      const step = () => { ctx.clearRect(0, 0, w, hgt); ctx.fillStyle = 'rgba(255,255,255,.9)'; flakes.forEach((f) => { f.y += f.v; f.s += .02; f.x += Math.sin(f.s) * .4; if (f.y > hgt) { f.y = -5; f.x = Math.random() * w } ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill() }); snowRaf = requestAnimationFrame(step) };
      step();
    }
    FX.toast('snow day unlocked');
    hero.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    clearTimeout(snowT);
    snowT = setTimeout(() => { cancelAnimationFrame(snowRaf); $('.snowfall')?.remove(); hero.classList.remove('snowday'); setLit(wasLit) }, 15000);
    return 'snow day. the lights are on, the lamp is off.';
  };
  const rave = snowDay;
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kpos = 0;
  addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kpos = k === konami[kpos] ? kpos + 1 : (k === konami[0] ? 1 : 0);
    if (kpos === konami.length) { kpos = 0; snowDay() }
  });

  /* ---------- the Duo folds to its outside display ---------- */
  const duoEl = $('#duo');
  let foldT;
  const setFold = (f) => {
    if (!duoEl) return;
    duoEl.classList.add('folding'); clearTimeout(foldT); foldT = setTimeout(() => duoEl.classList.remove('folding'), 760);
    duoEl.classList.toggle('folded', f);
    duoEl.setAttribute('aria-label', f ? 'iPhone Duo, folded: click to open' : 'iPhone Duo: click to fold');
    $('.tip', duoEl).textContent = f ? "Don't panic · click to open" : 'The Guide · click to fold';
    if (!f) showInfo(...K.guide);
  };
  duoEl?.addEventListener('click', () => setFold(!duoEl.classList.contains('folded')));
  const openGuide = () => setFold(false);

  /* ---------- the Veritas notebook opens ---------- */
  const nbOpen = $('#nbopen'), nbClosed = $('.o.notebook');
  const nbScrim = document.createElement('div'); nbScrim.className = 'nb-scrim'; nbScrim.hidden = true;
  if (nbOpen) document.body.append(nbScrim, nbOpen);
  function openNotebook() { info?.classList.remove('show'); nbClosed?.classList.add('lifted'); nbScrim.hidden = false; nbOpen.hidden = false }
  const closeNotebook = () => { nbOpen.hidden = true; nbScrim.hidden = true; nbClosed?.classList.remove('lifted') };
  nbScrim.addEventListener('click', () => closeNotebook());
  nbOpen?.addEventListener('click', (e) => { if (!e.target.closest('a')) closeNotebook() });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nbOpen && !nbOpen.hidden) closeNotebook() });

  /* ---------- headline word ---------- */
  const words = ['fix', 'teach', 'debug', 'ship', 'print', 'untangle'];
  let wi = 0;
  $('.swap')?.addEventListener('click', (e) => { wi = (wi + 1) % words.length; e.currentTarget.textContent = words[wi] });

  /* ---------- terminal (opens on the laptop when the desk is on screen) ---------- */
  const term = $('#term'), out = $('#term-out'), input = $('#term-input'), display = $('#display');
  const hist = []; let hi = 0, vimTrap = false;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const print = (html) => { out.insertAdjacentHTML('beforeend', html + '\n'); out.scrollTop = out.scrollHeight };
  const link = (t, u) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
  const deskInView = () => { if (!display) return false; const r = display.getBoundingClientRect(); return r.bottom > 120 && r.top < innerHeight * .6 };
  function openTerm() {
    if (deskInView()) { if (term.parentNode !== display) display.append(term); term.classList.add('docked'); if (narrow()) centreDesk() }
    else { if (term.parentNode !== document.body) document.body.append(term); term.classList.remove('docked') }
    term.classList.add('open');
    $$('[data-term]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  }
  function closeTerm() { term.classList.remove('open'); $$('[data-term]').forEach((b) => b.setAttribute('aria-expanded', 'false')) }
  const projects = {
    guide: ['the-guide', 'iPhone app. Wikipedia, retold by someone with opinions.', 'https://guidetoeverything.app'],
    tinsel: ['tinsel', 'Mac and Windows app. Holiday lights and snow for your desktop.', 'https://gettinsel.app'],
    veritas: ['veritas-village', 'Web + iPhone portal for a homeschool co-op.', 'https://veritasvillage.org'],
    hotdogs: ['hot-dogs-or-legs', 'A guessing game. You know the one.', 'https://msdyatt.github.io/hot-dogs-or-legs/'],
    musevita: ['muse-vita', 'PlayStation Vita client for Meta Muse (prototype).', 'https://github.com/msdyatt/MuseVita']
  };
  const cmds = {
    help: () => `available commands:
  whoami          who is this
  ls              list projects
  open <name>     open a project (guide, tinsel, veritas, hotdogs, musevita)
  resume          work history
  skills          what I work with
  certs           certifications
  lights on|off   the desk lamp
  season <name>   winter, spring, summer or fall
  tinsel          run tinsel.app on the laptop
  open guide      the Guide on the Duo
  …and a few you'll have to find. try ls -a
  roll            roll the d20
  theme dark|light
  hire            book a call
  contact         how to reach me
  clear, exit`,
    whoami: () => 'Sam Dyatt. Systems engineer for 15+ years, app builder lately, game master on weekends. Leander, TX.',
    ls: (a) => (a[0] === '-a' || a[0] === '-la' ? '.  ..  .secrets  .bees  ' : '') + Object.values(projects).map((p) => p[0] + '/').join('  '),
    open: (a) => { if ((a[0] || '').toLowerCase().startsWith('resume')) { loadResume(); openWin(resumeWin); return 'opening resume.doc…' } if ((a[0] || '').toLowerCase() === 'guide') { openGuide(); duoEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); return 'there it is, on the Duo.' } const p = projects[(a[0] || '').toLowerCase()]; if (!p) return 'usage: open guide | tinsel | veritas | hotdogs | musevita'; window.open(p[2], '_blank', 'noopener'); return `opening ${p[0]}… ${p[1]}` },
    resume: () => `2022–now   Innovative Computing Systems · systems support engineer (65+ law firms)
2021–2022  Easy Tiger · systems administrator
2020       AMBA · systems support engineer
2018–2020  Better Business Bureau · IT coordinator
2010–2017  iFixit · technical support team lead
2026       The Guide, Tinsel, Veritas Village · ${link('see the work', '#work')}`,
    skills: () => `systems   m365 · entra id · intune · autopilot · sharepoint · aws workspaces
apple     abm · jamf · zero-touch deployment
security  conditional access · duo · fortinet · sonicwall · meraki
code      powershell · python · sql · kql · swift · swiftui · react · supabase
people    training · documentation · explaining things plainly`,
    certs: () => 'Apple Certified Mac & iOS Technician · Apple Certified Support Professional · Fortinet Certified Professional · Duo Device Trust · CompTIA A+',
    lights: (a) => { const want = a[0] ? a[0] === 'on' : !hero.classList.contains('lit'); setLit(want); SFX.play('lamp'); if (!want && !pointerSeen) setLamp(narrow() ? 166 : 420, narrow() ? 300 : 330); return want ? 'click. lights on.' : 'click. back to the lamp.' },
    season: (a) => setSeason((a[0] || '').toLowerCase()) ? `the desk is now set for ${season}.` : 'usage: season winter | spring | summer | fall',
    roll: () => roll(),
    tinsel: () => setXmas(!disp.classList.contains('xmas-on')) ? 'tinsel.app is running. look at the laptop screen.' : 'tinsel.app quit.',
    tardis: () => { const going = !document.documentElement.classList.contains('y2k'); timeTravel(); return going ? 'vworp vworp. destination: 2003.' : 'vworp vworp. home again.' },
    theme: (a) => { const t = a[0]; if (t !== 'dark' && t !== 'light') return 'usage: theme dark | theme light'; document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t) } catch {} ; return `theme set to ${t}.` },
    hire: () => { window.open(CAL, '_blank', 'noopener'); return `opening ${link('cal.com/sam.dyatt', CAL)}…` },
    contact: () => `email     ${link('sam@samdyatt.com', 'mailto:sam@samdyatt.com')}
calendar  ${link('cal.com/sam.dyatt', CAL)}
linkedin  ${link('linkedin.com/in/sam-dyatt', 'https://www.linkedin.com/in/sam-dyatt')}
github    ${link('github.com/msdyatt', 'https://github.com/msdyatt')}`,
    clear: () => { out.innerHTML = ''; return null },
    exit: () => { closeTerm(); return null },
    sudo: (a) => a.join(' ') === 'make me a sandwich' ? 'Okay. 🥪' : a[0] === 'rm' ? 'absolutely not.' : a.length ? `${esc(a[0])}: permission denied. (you are not the boss of this website.)` : 'usage: sudo <something ill-advised>',
    ping: () => 'pong',
    date: () => new Date().toString(),
    echo: (a) => esc(a.join(' ')),
    history: () => hist.map((h, i) => `${i + 1}  ${esc(h)}`).join('\n') || '(empty)',
    rm: () => 'Nothing on this desk gets deleted.',
    coffee: () => "I don't drink it. Write me a letter instead.",
    xyzzy: () => 'A hollow voice says "Fool."',
    bees: () => { FX.bees(); return 'you get a bee! and you get a bee!' },
    matrix: () => { FX.matrix(); return 'wake up, sam…' },
    flip: () => { disp.classList.add('flipped'); return '(╯°□°)╯︵ ┻━┻' },
    unflip: () => { disp.classList.remove('flipped'); return '┬─┬ ノ( ゜-゜ノ)' },
    panic: () => { FX.panic(); return 'good advice, generally.' },
    rave: () => snowDay(),
    snow: () => snowDay(),
    keys: () => 'laptop keys that do things: ~ a b c d e f g h i j k l m n o p q r s t u v w x y z, 0-9, the arrows, esc, tab, shift, delete, return, the function row and the power key.',
    party: () => snowDay(),
    42: () => 'yes. now, what was the question?',
    answer: () => '42',
    fortune: () => ['You will fix a printer today. It will not stay fixed.', 'A short trip to the server room is in your future.', 'Have you tried turning it off and on again? You have not.', 'Someone nearby is about to say "it worked on my machine."', 'Your next password will also need a special character.', 'The cloud is just someone else\'s computer. Be nice to it.'][Math.floor(Math.random() * 6)],
    cowsay: (a) => { const t = esc(a.join(' ') || 'moo'); const line = '-'.repeat(t.length + 2); return ` ${line.replace(/-/g, '_')}\n< ${t} >\n ${line}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||` },
    moo: () => 'have you mooed today?',
    hack: (a) => { const tgt = esc(a.join(' ') || 'the mainframe'); setTimeout(() => print('[████░░░░░░] 40%  bypassing the firewall (it was unplugged)'), 500); setTimeout(() => print('[████████░░] 80%  enhancing… enhancing…'), 1100); setTimeout(() => print(`[██████████] access denied. ${tgt} has been notified. they said hi.`), 1700); return `hacking ${tgt}…` },
    'self-destruct': () => { [5, 4, 3, 2, 1].forEach((n, i) => setTimeout(() => print(String(n) + '…'), 500 * (i + 1))); setTimeout(() => { FX.quit(); print('just kidding. this site has no self-destruct. we checked twice.') }, 3100); return 'self-destruct sequence initiated.' },
    weather: () => 'Leander, TX: hot. it is always hot. (in winter, slightly less hot.)',
    vim: () => { vimTrap = true; return 'you are now in vim. good luck. (hint: :q)' },
    ':q': () => { if (!vimTrap) return 'you were never in vim. how did you know?'; vimTrap = false; return 'you escaped vim. most people never do.' },
    ':q!': () => cmds[':q'](),
    emacs: () => 'emacs is a great operating system. it just needs a good text editor.',
    sl: () => '      ====        ________                ___________\n  _D _|  |_______/        \\__I_I_____===__|_________|\n   |(_)---  |   H\\________/ |   |        =|___ ___|\n   /     |  |   H  |  |     |   |         ||_| |_||\n  |      |  |   H  |__--------------------| [___] |\n  | ________|___H__/__|_____/[][]~\\_______|       |\n  |/ |   |-----------I_____I [][] []  D   |=======|_\nyou meant ls. the train has left.',
    make: (a) => a.join(' ') === 'me a sandwich' ? 'what? make it yourself.' : a[0] === 'coffee' ? 'I don\'t drink it. try `make tea`.' : a[0] === 'tea' ? 'error: 418 I\'m a teapot.' : `make: *** No rule to make target '${esc(a.join(' ') || 'nothing')}'.`,
    brew: (a) => `==> Installing ${esc(a.slice(1).join(' ') || a.join(' ') || 'happiness')}…\n==> Error: ${esc(a.slice(1).join(' ') || 'happiness')} is not available as a bottle. Try a walk outside.`,
    please: () => 'since you asked nicely: ' + cmds.fortune(),
    hello: () => 'hi! type help if you are lost, or bees if you are bored.',
    dance: () => { const m = $('.o.mini'); m?.animate([{ translate: '0 0' }, { translate: '0 -8px', rotate: '10deg' }, { translate: '0 0', rotate: '-10deg' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 900, iterations: 3 }); return 'the wizard is dancing. do not tell her you saw.' },
    'cat': (a) => a[0] === '.secrets' ? 'things to try:\n  press keys on the laptop keyboard (b, m, p, q, f, space)\n  click the d20 and the SD card\n  ↑ ↑ ↓ ↓ ← → ← → b a (on your own keyboard)\n  minimize this window\n  bees, snow, matrix, flip, hack, cowsay, fortune, sl, vim, keys' : a[0] ? `cat: ${esc(a[0])}: no such file. try ls -a` : 'meow.',
    'sudo!!': () => 'nice try.',
    exit_vim: () => cmds[':q']()
  };
  cmds.about = cmds.whoami; cmds.projects = cmds.ls; cmds.experience = cmds.resume; cmds.cls = cmds.clear;
  const run = (line) => {
    const raw = line.trim();
    print(`<span class="p">sam@samdyatt ~ %</span> ${esc(raw)}`);
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    const [c, ...args] = raw.split(/\s+/);
    if (vimTrap && !c.startsWith(':')) { print('-- INSERT --  (you are still in vim. try :q)'); return }
    const fn = cmds[c.toLowerCase()] || cmds[raw.toLowerCase()];
    const res = fn ? fn(args) : `command not found: ${esc(c)}. try help`;
    if (res) print(res);
  };
  $('#term-form')?.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = '' });
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi] }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || '' }
    else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(cmds).filter((k) => k.startsWith(input.value)); if (m.length === 1) input.value = m[0] + ' '; else if (m.length) print(m.join('  ')) }
    else if (e.key === 'Escape') closeTerm();
  });
  $$('[data-term]').forEach((b) => b.addEventListener('click', () => term.classList.contains('open') ? closeTerm() : openTerm()));
  $('#term-close')?.addEventListener('click', closeTerm);
  $('#term-min')?.addEventListener('click', closeTerm);
  $('#term-zoom')?.addEventListener('click', () => term.classList.toggle('zoom'));
  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.key === '~' || e.key === '`') && !typing) { e.preventDefault(); term.classList.contains('open') ? closeTerm() : openTerm() }
  });
  try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t } catch {}

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .12 });
    $$('.reveal').forEach((n) => io.observe(n));
  } else $$('.reveal').forEach((n) => n.classList.add('in'));
  var setYear = () => $$('[data-year]').forEach((n) => (n.textContent = document.documentElement.classList.contains('y2k') ? 2003 : new Date().getFullYear()));
  setYear();
})();
