// Glitch transition between two screenshots: torn slices, colour bars and a decoding label.
window.Glitch = function (stage, image, layer, tag) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SLICES = 16, STEPS = 9, STEP_MS = 48, SWAP_AT = 3;
  const CHARS = '#$%&/\\<>[]{}01';
  let timer = 0, run = 0;
  const rand = (n) => Math.random() * n;
  const url = (src) => `url("${src.replace(/["\\]/g, '\\$&')}")`;

  function stop() {
    clearTimeout(timer);
    layer.replaceChildren();
    stage.classList.remove('glitching');
  }

  function frame(src, power, direction) {
    const parts = [];
    let top = 0;
    for (let i = 0; i < SLICES && top < 100; i++) {
      const height = i === SLICES - 1 ? 100 - top : 2 + rand(11);
      const slice = document.createElement('div');
      slice.className = 'slice';
      slice.style.backgroundImage = url(src);
      slice.style.clipPath = `inset(${top}% 0 ${Math.max(0, 100 - top - height)}% 0)`;
      if (Math.random() < 0.55 * power) {
        slice.style.transform = `translateX(${direction * (rand(16) - 5) * power}%)`;
        if (Math.random() < 0.5) slice.style.filter = `hue-rotate(${rand(360)}deg) saturate(${2 + rand(3)}) ${Math.random() < 0.3 ? 'invert(1)' : 'contrast(1.4)'}`;
      }
      parts.push(slice);
      top += height;
    }
    for (let i = 0; i < Math.round(6 * power); i++) {
      const bar = document.createElement('i');
      bar.className = Math.random() < 0.5 ? 'bar cyan' : 'bar pink';
      bar.style.cssText = `top:${rand(96)}%;left:${rand(60)}%;width:${15 + rand(60)}%;height:${0.4 + rand(3.5)}%`;
      parts.push(bar);
    }
    layer.replaceChildren(...parts);
  }

  const scramble = (text, done) => [...text].map((c, i) => (i / text.length < done || c === ' ' ? c : CHARS[Math.floor(rand(CHARS.length))])).join('');

  // Shows `src`; direction is 1 for forward and -1 for backward.
  return function show(src, label, direction) {
    const current = ++run;
    stop();
    const next = new Image();
    next.onload = next.onerror = () => {
      if (current !== run) return; // a newer image was asked for while this one loaded
      const old = image.getAttribute('src');
      if (calm.matches || !old) { image.src = src; tag.textContent = label; return; }
      stage.classList.add('glitching');
      let step = 0;
      const tick = () => {
        if (current !== run) return;
        if (step === SWAP_AT) image.src = src;
        if (step >= STEPS) { tag.textContent = label; stop(); return; }
        // Strongest in the middle of the transition, then it settles.
        const power = step < SWAP_AT ? 0.45 + step * 0.25 : 1 - (step - SWAP_AT) / (STEPS - SWAP_AT);
        frame(step < SWAP_AT ? old : src, power, direction);
        tag.textContent = scramble(label, step / STEPS);
        step++;
        timer = setTimeout(tick, STEP_MS);
      };
      tick();
    };
    next.src = src;
  };
};
