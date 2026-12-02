/* Intention Space Cube — a 2×2 cube simulator with dimension-labelled faces.
   No dependencies. Mount with IntentionCube.mount(element). */
(function () {
  'use strict';

  // Home orientation: Architecture (white) at the base, Signals (yellow) on top.
  const DIMS = {
    U: { name: 'Signals',               short: 'S',    color: '#ffd500', ink: '#4a3c00' },
    D: { name: 'Passion / Architecture', short: 'A',   color: '#ffffff', ink: '#3a3f45' },
    F: { name: 'Design Nodes (DN)',     short: 'DN',   color: '#009b48', ink: '#ffffff' },
    B: { name: 'Pulses',                short: 'P',    color: '#0046ad', ink: '#ffffff' },
    R: { name: 'Intentions',            short: 'I',    color: '#ff6a00', ink: '#ffffff' },
    L: { name: 'CPUX',                  short: 'CPUX', color: '#7a4a24', ink: '#ffffff' }
  };
  const N = { R: [1, 0, 0], L: [-1, 0, 0], U: [0, -1, 0], D: [0, 1, 0], F: [0, 0, 1], B: [0, 0, -1] };
  const FT = { F: '', B: 'rotateY(180deg)', R: 'rotateY(90deg)', L: 'rotateY(-90deg)', U: 'rotateX(90deg)', D: 'rotateX(-90deg)' };
  const ROT_AXIS = { x: 'R', y: 'U', z: 'F' };

  const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ap = (M, v) => M.map(r => dot(r, v));
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  function rot(k, deg) {
    const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), C = 1 - c, [x, y, z] = k;
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
            [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
            [z * x * C - y * s, z * y * C + x * s, c + z * z * C]];
  }
  const inv = m => m.endsWith("'") ? m[0] : m.endsWith('2') ? m : m + "'";
  const parse = m => {
    const f = m[0], mod = m.slice(1), axisFace = ROT_AXIS[f] || f;
    return { all: !!ROT_AXIS[f], n: N[axisFace], deg: mod === "'" ? -90 : mod === '2' ? 180 : 90 };
  };
  const valid = m => /^[UDRLFBxyz]('|2)?$/.test(m);

  function mount(root, opts) {
    opts = Object.assign({ labels: true, compact: false }, opts || {});
    root.classList.add('ic');
    if (opts.compact) root.classList.add('ic-compact');
    const dark = f => DIMS[f].ink === '#ffffff';
    root.innerHTML = `
      <div class="ic-stage" tabindex="0" aria-label="3D cube. Drag to rotate the view.">
        <div class="ic-view"></div>
        <div class="ic-status">Solved</div>
        <div class="ic-hint">Drag to look around · double-click to reset view</div>
      </div>
      <div class="ic-side">
        <div class="ic-panel">
          <h3>1 · Choose a face <span class="ic-selname"></span></h3>
          <div class="ic-faces" role="radiogroup" aria-label="Face to turn">${['U', 'D', 'R', 'L', 'F', 'B'].map(f =>
            `<button type="button" role="radio" class="ic-f${dark(f) ? ' dk' : ''}" style="background:${DIMS[f].color}" data-sel="${f}" title="${DIMS[f].name}">${f}</button>`).join('')}
            ${['x', 'y', 'z'].map(f => `<button type="button" role="radio" class="ic-w" data-sel="${f}" title="Whole cube, like ${ROT_AXIS[f]}">${f}</button>`).join('')}</div>
          <h3>2 · Choose a turn</h3>
          <div class="ic-turns">
            <button type="button" class="ic-turn" data-dir=""><b>↻ 90°</b><small></small></button>
            <button type="button" class="ic-turn" data-dir="2"><b>180°</b><small></small></button>
            <button type="button" class="ic-turn" data-dir="'"><b>↺ 90°</b><small></small></button>
          </div>
        </div>
        <div class="ic-panel">
          <div class="ic-row">
            <button type="button" class="ic-primary" data-a="scramble">Scramble</button>
            <button type="button" data-a="undo">Undo</button>
            <button type="button" data-a="reset">Reset</button>
          </div>
          <div class="ic-hist" aria-live="polite">No moves yet</div>
          <div class="ic-meta"><span class="ic-count">0 moves</span>
            <span class="ic-opts"><label><input type="checkbox" data-o="labels" ${opts.labels ? 'checked' : ''}> Labels</label>
            <label><input type="checkbox" data-o="fast"> Fast</label></span></div>
        </div>
        <details class="ic-panel ic-netbox"${opts.compact ? '' : ' open'}>
          <summary>Unfolded view</summary>
          <div class="ic-net"></div>
        </details>
      </div>`;

    const stage = root.querySelector('.ic-stage'), view = root.querySelector('.ic-view');
    const statusEl = root.querySelector('.ic-status'), histEl = root.querySelector('.ic-hist'), countEl = root.querySelector('.ic-count');
    const fastEl = root.querySelector('[data-o=fast]'), labelsEl = root.querySelector('[data-o=labels]');
    let S = 0;

    // Build the 8 cubies
    const cubies = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const p = [x, y, z], el = document.createElement('div'), st = {};
      el.className = 'ic-cubie';
      for (const k in N) {
        const f = document.createElement('div');
        f.className = 'ic-face'; f.dataset.k = k;
        if (dot(p, N[k]) > 0) {
          st[k] = k;
          f.innerHTML = `<i style="background:${DIMS[k].color};color:${DIMS[k].ink}"><span>${DIMS[k].short}</span></i>`;
        }
        el.appendChild(f);
      }
      view.appendChild(el);
      cubies.push({ p, R: I3(), el, st });
    }

    function tf(R, p) {
      const h = S / 2 * 1.02;
      return `matrix3d(${R[0][0]},${R[1][0]},${R[2][0]},0,${R[0][1]},${R[1][1]},${R[2][1]},0,${R[0][2]},${R[1][2]},${R[2][2]},0,0,0,0,1) translate3d(${p[0] * h}px,${p[1] * h}px,${p[2] * h}px)`;
    }
    function draw(anim) {
      for (const c of cubies) {
        const R = anim && anim.set.has(c) ? mul(anim.M, c.R) : c.R;
        c.el.style.transform = tf(R, c.p);
      }
    }
    function size() {
      S = Math.round(Math.min(stage.clientWidth, stage.clientHeight) * 0.26);
      view.style.setProperty('--s', S + 'px');
      view.style.setProperty('--fs', Math.max(10, Math.round(S * 0.2)) + 'px');
      for (const c of cubies) for (const f of c.el.children) f.style.transform = `${FT[f.dataset.k]} translateZ(${S / 2}px)`;
      draw();
    }

    // View rotation by drag
    const HOME = { rx: -28, ry: -38 };
    let rx = HOME.rx, ry = HOME.ry, drag = null;
    const setView = () => { view.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
    setView();
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, rx, ry }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => {
      if (!drag) return;
      ry = drag.ry + (e.clientX - drag.x) * 0.5;
      rx = Math.max(-89, Math.min(89, drag.rx - (e.clientY - drag.y) * 0.5));
      setView();
    });
    stage.addEventListener('pointerup', () => { drag = null; });
    stage.addEventListener('pointercancel', () => { drag = null; });
    stage.addEventListener('dblclick', () => { rx = HOME.rx; ry = HOME.ry; setView(); });

    // Move queue with animation
    const queue = []; let busy = false, history = [];
    const listeners = [];
    function enqueue(m, rec = true, dur) { if (!valid(m)) return; queue.push({ m, rec, dur }); if (!busy) next(); }
    function next() {
      const job = queue.shift();
      if (!job) { busy = false; return; }
      busy = true;
      const { all, n, deg } = parse(job.m);
      const set = new Set(cubies.filter(c => all || dot(ap(c.R, c.p), n) > 0));
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const base = job.dur != null ? job.dur : (fastEl.checked ? 90 : 230);
      const dur = reduce ? 0 : base * (Math.abs(deg) === 180 ? 1.5 : 1);
      const t0 = performance.now();
      const step = now => {
        const t = dur ? Math.min(1, (now - t0) / dur) : 1;
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        if (t < 1) { draw({ set, M: rot(n, deg * e) }); requestAnimationFrame(step); }
        else {
          const M = rot(n, deg);
          for (const c of set) c.R = mul(M, c.R).map(r => r.map(Math.round));
          if (job.rec) history.push(job.m);
          draw(); update(); next();
        }
      };
      requestAnimationFrame(step);
    }
    const solved = () => { const a = JSON.stringify(cubies[0].R); return cubies.every(c => JSON.stringify(c.R) === a); };

    // Unfolded net
    const NETPOS = { U: [1, 0], L: [0, 1], F: [1, 1], R: [2, 1], B: [3, 1], D: [1, 2] };
    const net = root.querySelector('.ic-net');
    net.innerHTML = Array.from({ length: 12 }, (_, i) => {
      const c = i % 4, r = Math.floor(i / 4);
      const f = Object.keys(NETPOS).find(k => NETPOS[k][0] === c && NETPOS[k][1] === r);
      return f ? `<div class="ic-nf" data-f="${f}" title="${f} face"><span></span><span></span><span></span><span></span></div>` : '<div></div>';
    }).join('');
    const nf = {}; net.querySelectorAll('.ic-nf').forEach(el => { nf[el.dataset.f] = el; });
    const bi = v => v > 0 ? 1 : 0;
    function cell(face, [x, y, z]) {
      switch (face) {
        case 'F': return [bi(x), bi(y)];  case 'B': return [bi(-x), bi(y)];
        case 'R': return [bi(-z), bi(y)]; case 'L': return [bi(z), bi(y)];
        case 'U': return [bi(x), bi(z)];  case 'D': return [bi(x), bi(-z)];
      }
    }
    function drawNet() {
      for (const c of cubies) {
        const pos = ap(c.R, c.p);
        for (const k in c.st) {
          const wn = ap(c.R, N[k]);
          const face = Object.keys(N).find(f => dot(N[f], wn) > 0.5);
          const [col, row] = cell(face, pos);
          const sp = nf[face].children[row * 2 + col];
          sp.style.background = DIMS[k].color; sp.style.color = DIMS[k].ink;
          sp.textContent = DIMS[k].short;
        }
      }
    }

    function update() {
      histEl.textContent = history.length ? history.join(' ') : 'No moves yet';
      histEl.scrollTop = 1e6;
      const fm = history.filter(m => !ROT_AXIS[m[0]]).length;
      countEl.textContent = fm + (fm === 1 ? ' move' : ' moves');
      const ok = solved();
      statusEl.textContent = ok ? (fm ? 'Aligned!' : 'Aligned') : 'Mixed';
      statusEl.classList.toggle('ok', ok && fm > 0);
      drawNet();
      listeners.forEach(fn => fn({ solved: ok, history: history.slice() }));
    }
    function setLabels(on) { root.classList.toggle('ic-nolabels', !on); }
    setLabels(opts.labels);

    function reset() { if (busy) return; for (const c of cubies) c.R = I3(); history = []; draw(); update(); }
    function undo() { if (busy || !history.length) return; enqueue(inv(history.pop()), false); }
    function scramble() {
      if (busy) return; reset();
      const faces = ['R', 'U', 'F', 'L', 'D', 'B'], mods = ['', "'", '2'];
      let last = '', seq = [];
      while (seq.length < 11) {
        const f = faces[Math.floor(Math.random() * 6)];
        if (f === last) continue; last = f; seq.push(f + mods[Math.floor(Math.random() * 3)]);
      }
      seq.forEach(m => enqueue(m, true, 70));
    }
    const split = alg => String(alg).trim().split(/\s+/).filter(Boolean);
    function run(alg) { split(alg).forEach(m => enqueue(m)); }
    // Reset, then apply a set-up sequence quickly without recording it (for practice drills).
    function setup(alg) { if (busy) return; reset(); split(alg).forEach(m => enqueue(m, false, 60)); }

    // Face + turn picker
    let sel = 'R';
    const selName = root.querySelector('.ic-selname');
    function select(f) {
      sel = f;
      root.querySelectorAll('[data-sel]').forEach(b => {
        const on = b.dataset.sel === f;
        b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
      });
      selName.textContent = DIMS[f] ? `· ${DIMS[f].name}` : `· whole cube, like ${ROT_AXIS[f]}`;
      root.querySelectorAll('.ic-turn').forEach(b => { b.querySelector('small').textContent = f + b.dataset.dir; });
    }
    root.querySelectorAll('[data-sel]').forEach(b => b.addEventListener('click', () => select(b.dataset.sel)));
    root.querySelectorAll('.ic-turn').forEach(b => b.addEventListener('click', () => enqueue(sel + b.dataset.dir)));
    select('R');
    root.querySelector('[data-a=scramble]').addEventListener('click', scramble);
    root.querySelector('[data-a=undo]').addEventListener('click', undo);
    root.querySelector('[data-a=reset]').addEventListener('click', reset);
    labelsEl.addEventListener('change', () => setLabels(labelsEl.checked));

    document.addEventListener('keydown', e => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const k = e.key.toUpperCase();
      if ('UDRLFB'.includes(k)) { select(k); enqueue(k + (e.shiftKey ? "'" : '')); }
      else if ('XYZ'.includes(k)) { select(k.toLowerCase()); enqueue(k.toLowerCase() + (e.shiftKey ? "'" : '')); }
    });

    const ro = new ResizeObserver(size); ro.observe(stage);
    size(); update();
    return { run, setup, reset, undo, scramble, enqueue, onChange: fn => listeners.push(fn), isBusy: () => busy };
  }

  window.IntentionCube = { DIMS, mount };
})();
