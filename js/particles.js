// The portrait is drawn with particles. The pointer opens a lens in which the face is made of logos,
// and a click (or a logo under the portrait) gathers the particles into that logo.
(function () {
  const canvas = document.getElementById('portrait');
  const data = window.PORTRAIT;
  if (!canvas || !data || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logos = window.Path2D ? window.LOGOS || [] : [];
  const pointer = { x: -9999, y: -9999 };
  // Colour bands from the dark hoodie (deep blue) to the bright skin (soft violet-white).
  const COLORS = ['#1a2c5c', '#26478f', '#3f74e0', '#7b72ee', '#bba9ff', '#f6f3ff'];
  const CELL = 0.058;      // size of one logo in the lens, as a share of the portrait
  const LENS = 0.2;        // lens radius, same unit
  const SHAPE = 0.7;       // size of a gathered logo
  const HOLD_MS = 2600;    // how long a clicked logo stays
  const dots = [];
  for (let i = 0; i < data.points.length; i += 3) {
    const raw = data.points[i + 2] / 99;
    // More contrast, so eyes, brows and hair stay readable.
    const l = Math.max(0, Math.min(1, (raw - 0.5) * 1.55 + 0.46));
    dots.push({
      hx: data.points[i] / data.size, hy: data.points[i + 1] / data.size,
      x: Math.random(), y: Math.random(), vx: 0, vy: 0, l,
      band: Math.min(COLORS.length - 1, Math.floor(l * COLORS.length)),
      r: 0.45 + l * 0.95, phase: Math.random() * Math.PI * 2,
    });
  }
  // Grouping by colour keeps the number of style changes per frame small.
  dots.sort((a, b) => a.band - b.band);

  // ---------- the logo grid seen through the lens ----------
  // Each cell of the portrait gets one logo, as bright as the face is there.
  function buildCells() {
    const found = new Map();
    for (const d of dots) {
      const row = Math.floor(d.hy / CELL), shift = row % 2 ? CELL / 2 : 0, col = Math.floor((d.hx - shift) / CELL);
      const key = col + ':' + row;
      const cell = found.get(key) || { x: (col + 0.5) * CELL + shift, y: (row + 0.5) * CELL, col, row, sum: 0, n: 0 };
      cell.sum += d.l; cell.n++;
      found.set(key, cell);
    }
    return [...found.values()].filter((c) => c.n > 3).map((c) => ({
      x: c.x, y: c.y, light: c.sum / c.n,
      logo: Math.abs(c.col * 5 + c.row * 7) % (logos.length || 1),
    }));
  }
  const cells = logos.length ? buildCells() : [];

  const sprites = logos.map((logo) => {
    const s = document.createElement('canvas');
    s.width = s.height = 96;
    const g = s.getContext('2d');
    g.scale(4, 4); g.fillStyle = logo.color; g.fill(new Path2D(logo.path));
    return s;
  });

  // Where each particle goes to draw a logo: random filled pixels of the shape.
  const shapes = new Map();
  function shapeOf(index) {
    if (shapes.has(index)) return shapes.get(index);
    const n = 192, s = document.createElement('canvas');
    s.width = s.height = n;
    const g = s.getContext('2d');
    g.scale(n / 24, n / 24); g.fill(new Path2D(logos[index].path));
    const alpha = g.getImageData(0, 0, n, n).data, filled = [];
    for (let p = 3; p < alpha.length; p += 4) if (alpha[p] > 128) filled.push((p - 3) / 4);
    const points = dots.map(() => {
      const at = filled[Math.floor(Math.random() * filled.length)];
      const u = ((at % n) + Math.random()) / n, v = (Math.floor(at / n) + Math.random()) / n;
      return [0.5 + (u - 0.5) * SHAPE, 0.45 + (v - 0.5) * SHAPE];
    });
    shapes.set(index, points);
    return points;
  }

  let w = 0, h = 0, side = 0, left = 0, top = 0, visible = true, frame = 0;
  let morph = -1, lens = 0, holdTimer = 0, next = 0;
  const caption = document.getElementById('logoName');
  const buttons = [];

  // `index` -1 shows the face again.
  function show(index) {
    clearTimeout(holdTimer);
    morph = index;
    if (caption) caption.textContent = index < 0 ? '' : logos[index].name;
    buttons.forEach((b, i) => b.classList.toggle('on', i === index));
    if (calm) draw(0);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width; h = rect.height; side = Math.min(w, h);
    left = (w - side) / 2; top = (h - side) / 2;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (calm) draw(0);
  }

  function draw(time) {
    ctx.clearRect(0, 0, w, h);
    const size = side / data.size, reach = side * LENS;
    const open = morph < 0 && pointer.x > -9000 && cells.length;
    // The lens opens and closes smoothly.
    lens = calm ? (open ? 1 : 0) : lens + ((open ? 1 : 0) - lens) * 0.16;
    const radius = reach * lens;
    const target = morph < 0 ? null : shapeOf(morph);
    let band = -1;
    if (target) ctx.fillStyle = logos[morph].color;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const gx = target ? target[i][0] : d.hx, gy = target ? target[i][1] : d.hy;
      const tx = left + gx * side + (calm ? 0 : Math.sin(time / 900 + d.phase) * 0.8);
      const ty = top + gy * side + (calm ? 0 : Math.cos(time / 1100 + d.phase) * 0.8);
      if (calm) { d.x = tx; d.y = ty; } else {
        if (d.x <= 1 && d.y <= 1) { d.x *= w; d.y *= h; }
        d.vx = (d.vx + (tx - d.x) * 0.018) * 0.86;
        d.vy = (d.vy + (ty - d.y) * 0.018) * 0.86;
        d.x += d.vx; d.y += d.vy;
      }
      // Particles under the lens make room for the logos.
      if (radius > 1 && Math.hypot(d.x - pointer.x, d.y - pointer.y) < radius * 0.92) continue;
      if (!target && d.band !== band) { band = d.band; ctx.fillStyle = COLORS[band]; }
      const r = d.r * size * 0.62;
      ctx.fillRect(d.x - r / 2, d.y - r / 2, r, r);
    }
    if (radius > 1) drawLens(radius);
  }

  function drawLens(radius) {
    let nearest = null, best = Infinity;
    for (const c of cells) {
      const x = left + c.x * side, y = top + c.y * side, dist = Math.hypot(x - pointer.x, y - pointer.y);
      if (dist >= radius) continue;
      const near = 1 - dist / radius;
      const s = CELL * side * (0.72 + near * 0.5);
      ctx.globalAlpha = Math.min(1, near * 2.4) * (0.22 + c.light * 0.78) * lens;
      ctx.drawImage(sprites[c.logo], x - s / 2, y - s / 2, s, s);
      if (dist < best) { best = dist; nearest = c; }
    }
    ctx.globalAlpha = lens;
    ctx.strokeStyle = 'rgba(139,92,246,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2); ctx.stroke();
    if (nearest && best < CELL * side) {
      const name = logos[nearest.logo].name;
      ctx.font = '600 13px Inter, system-ui, sans-serif';
      const width = ctx.measureText(name).width + 20;
      // Above the lens, or below it near the top edge.
      const y = pointer.y - radius - 14 > 14 ? pointer.y - radius - 14 : pointer.y + radius + 16;
      const x = Math.max(width / 2 + 2, Math.min(w - width / 2 - 2, pointer.x));
      ctx.fillStyle = '#0b1426'; ctx.fillRect(x - width / 2, y - 12, width, 24);
      ctx.strokeStyle = logos[nearest.logo].color; ctx.strokeRect(x - width / 2, y - 12, width, 24);
      ctx.fillStyle = '#f9fafb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, x, y + 1);
    }
    ctx.globalAlpha = 1;
  }

  function loop(time) {
    draw(time);
    frame = visible ? requestAnimationFrame(loop) : 0;
  }

  function aim(e) {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    if (calm) draw(0);
  }
  function away() { pointer.x = pointer.y = -9999; if (calm) draw(0); }

  let down = null;
  canvas.addEventListener('pointermove', aim);
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; aim(e); });
  canvas.addEventListener('pointerup', (e) => {
    // A tap or click gathers the next logo; a drag only moves the lens.
    const tap = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8;
    down = null;
    if (e.pointerType !== 'mouse') away();
    if (!tap || !logos.length) return;
    show(next);
    next = (next + 1) % logos.length;
    away();
    holdTimer = setTimeout(() => show(-1), HOLD_MS);
  });
  canvas.addEventListener('pointerleave', away);
  canvas.addEventListener('pointercancel', away);

  const row = document.getElementById('logoRow');
  if (row) {
    logos.forEach((logo, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', logo.name);
      b.style.setProperty('--c', logo.color);
      // The path comes from logos.js, which is part of this site.
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${logo.path}"/></svg>`;
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(i); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(-1); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) show(i); });
      b.addEventListener('blur', () => show(-1));
      // Touch and keyboard have no hover: show it for a moment.
      b.addEventListener('click', () => { show(i); if (!b.matches(':hover') || window.matchMedia('(hover: none)').matches) holdTimer = setTimeout(() => show(-1), HOLD_MS); });
      row.appendChild(b);
      buttons.push(b);
    });
  }

  window.addEventListener('resize', resize);
  resize();
  if (!calm) {
    // Stop drawing while the hero is off screen.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; if (visible && !frame) frame = requestAnimationFrame(loop); }).observe(canvas);
    }
    frame = requestAnimationFrame(loop);
  }
})();
