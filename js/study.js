// Case study dialog, with a request that travels through the layers of the project.
window.Study = function (P, getLang, esc) {
  const $ = (s) => document.querySelector(s);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = $('#study'), canvas = () => $('#jCanvas');
  const STEP_MS = 2600;
  let project = null, step = 0, playing = false, timer = 0, frame = 0, sparks = [];
  const ui = (k) => P.ui[k][getLang()];
  const t = (v) => v[getLang()];

  // An optional titled list: not every project has these sections.
  const list = (title, items) => (items ? `<h4>${esc(ui(title))}</h4><ul class="feat">${t(items).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '');

  function render() {
    const s = project.study, journey = s.journey;
    $('#stTitle').textContent = project.name;
    $('#stBody').innerHTML = `<p class="lead">${esc(t(s.summary))}</p>
      <div class="tools">${project.tags.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
      <h4>${esc(ui('built'))}</h4><ul class="feat">${t(s.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <h4>${esc(ui('how'))}</h4><p>${esc(t(s.how))}</p>
      ${list('securityTitle', s.security)}${list('scenariosTitle', s.scenarios)}
      ${journey ? `<h4>${esc(ui('journey'))}: ${esc(t(journey.title))}</h4>
        <div class="journey"><canvas id="jCanvas" aria-hidden="true"></canvas>
          <ol>${journey.steps.map((x, i) => `<li><button type="button" data-step="${i}"><i>${i + 1}</i>${esc(x.node)}</button></li>`).join('')}</ol></div>
        <p class="jtext" id="jText" aria-live="polite"></p>
        <button type="button" class="btn ghost" id="jPlay"></button>` : ''}
      <div class="actions">${project.github ? `<a class="btn" href="${esc(project.github)}" target="_blank" rel="noopener">${esc(ui('github'))} ↗</a>` : ''}</div>
      <p class="src">${project.github ? esc(ui('source')) : ''}</p>`;
    if (!journey) return;
    dialog.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => { setPlaying(false); go(+b.dataset.step); }));
    $('#jPlay').onclick = () => setPlaying(!playing);
  }

  const buttons = () => [...dialog.querySelectorAll('[data-step]')];

  function go(to, travel = true) {
    const steps = project.study.journey.steps, from = step;
    step = (to + steps.length) % steps.length;
    buttons().forEach((b, i) => { b.classList.toggle('on', i === step); b.classList.toggle('done', i < step); b.setAttribute('aria-current', i === step); });
    $('#jText').textContent = t(steps[step].text);
    if (travel && !calm.matches && from !== step) emit(from, step);
  }

  function setPlaying(value) {
    playing = value;
    clearInterval(timer);
    if (playing) timer = setInterval(() => go(step + 1), STEP_MS);
    $('#jPlay').textContent = ui(playing ? 'pause' : 'play');
  }

  // A burst of particles flies from one layer to the next.
  function emit(from, to) {
    const base = canvas().getBoundingClientRect(), nodes = buttons();
    const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top]; };
    const a = centre(nodes[from]), b = centre(nodes[to]);
    const born = performance.now();
    for (let i = 0; i < 46; i++) sparks.push({ a, b, born: born + i * 9, spread: (Math.random() - 0.5) * 34, size: 1 + Math.random() * 2.2, pink: i % 3 === 0 });
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw(now) {
    const c = canvas();
    if (!c || !dialog.open) { frame = 0; sparks = []; return; }
    const ratio = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * ratio)) { c.width = Math.round(w * ratio); c.height = Math.round(h * ratio); }
    const g = c.getContext('2d');
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, h);
    sparks = sparks.filter((p) => now - p.born < 800);
    for (const p of sparks) {
      const k = Math.max(0, (now - p.born) / 800), e = k * k * (3 - 2 * k);
      const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], len = Math.hypot(dx, dy) || 1, bend = Math.sin(Math.PI * k) * p.spread;
      g.globalAlpha = Math.sin(Math.PI * Math.min(1, k)) * 0.95;
      g.fillStyle = p.pink ? '#ff2bd6' : '#22e6ff';
      g.beginPath();
      g.arc(p.a[0] + dx * e - (dy / len) * bend, p.a[1] + dy * e + (dx / len) * bend, p.size, 0, Math.PI * 2);
      g.fill();
    }
    frame = sparks.length ? requestAnimationFrame(draw) : 0;
  }

  $('#stClose').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { clearInterval(timer); playing = false; });

  return function open(p) {
    project = p; step = 0;
    render();
    if (!dialog.open) dialog.showModal();
    $('#stBody').scrollTop = 0;
    if (p.study.journey) { go(0, false); setPlaying(!calm.matches); }
  };
};
