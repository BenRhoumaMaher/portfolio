// The career told as a scroll story (one stop per internship, diploma and job, oldest first)
// and the chapter rail that shows where the reader is in the page.
window.Story = function (P, getLang, esc, openStudy) {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = (v) => (typeof v === 'string' ? v : v[getLang()]);
  const ui = (k) => t(P.ui[k]);
  const pad = (n) => String(n).padStart(2, '0');
  let stops = [], flat = false, chapter = -1;

  const year = (stop) => stop.at.slice(0, 4);
  const title = (stop) => t(stop.study ? stop.study.degree : stop.job.role);
  const projectOf = (job) => job.project && P.projects.find((p) => p.name === job.project && p.study);

  function stopHtml(stop, i) {
    if (stop.study) {
      const s = stop.study;
      return `<article class="stop glass diploma" data-i="${i}">
        <p class="stop-kind">${esc(ui('kindDiploma'))}</p>
        <h3>${esc(t(s.degree))}</h3>
        <p class="stop-place">${esc(t(s.school))} · ${esc(t(s.date))}</p></article>`;
    }
    const job = stop.job, project = projectOf(job);
    const length = window.Experience.format(window.Experience.months(job.from, job.to), getLang());
    return `<article class="stop glass ${job.type}" data-i="${i}">
      <p class="stop-kind">${esc(ui(job.type === 'job' ? 'kindJob' : 'kindIntern'))}</p>
      <h3>${esc(t(job.role))}</h3>
      <p class="stop-place">${esc(job.company)} · ${esc(t(job.date))} · ${esc(length)}</p>
      <p class="stop-line">${esc(job.points[getLang()][0])}</p>
      ${project ? `<button type="button" class="stop-project" data-project="${esc(project.name)}">
        ${project.images.length ? `<img src="${encodeURI(project.images[0])}" alt="" loading="lazy">` : ''}
        <span><small>${esc(ui('builtThere'))}</small>${esc(project.name)} · ${esc(ui('study'))} →</span></button>` : ''}
      <div class="tools">${job.tools.map((x) => `<span>${esc(x)}</span>`).join('')}</div></article>`;
  }

  function render() {
    stops = [
      ...P.experience.map((job) => ({ at: job.from, job })),
      ...P.education.map((study) => ({ at: study.graduated, study })),
    ].sort((a, b) => a.at.localeCompare(b.at));
    // Without motion, or on a screen too short for a pinned scene, the stops are a plain list.
    flat = calm || window.innerHeight < 520;
    const box = $('#story');
    box.classList.toggle('flat', flat);
    box.style.setProperty('--n', stops.length);
    box.innerHTML = `<div class="story-pin">
      <div class="story-years" aria-hidden="true">${stops.map((s, i) => `<span data-i="${i}">${year(s)}</span>`).join('')}</div>
      <div class="story-stops">${stops.map(stopHtml).join('')}</div>
      <div class="story-track"><i class="story-fill"></i>
        <ol>${stops.map((s, i) => `<li><button type="button" data-i="${i}" aria-label="${esc(year(s))}: ${esc(title(s))}"><span>${esc(year(s))}</span></button></li>`).join('')}</ol>
      </div></div>`;
    $$('#story .stop-project').forEach((b) => (b.onclick = () => openStudy(P.projects.find((p) => p.name === b.dataset.project))));
    $$('#story .story-track button').forEach((b) => (b.onclick = () => jump(+b.dataset.i)));

    $$('[data-kicker]').forEach((el) => {
      const n = +el.dataset.kicker;
      el.innerHTML = `${esc(ui('chapter'))} <b>${pad(n)}</b> · ${esc(t(P.ui.chapters[n - 1].label))}`;
    });
    $('#chapters').innerHTML = `<div class="ch-track"><i class="ch-fill"></i><ol>${P.ui.chapters.map((c, i) =>
      `<li><a href="#${c.id}" data-c="${i + 1}" title="${esc(t(c.label))}" aria-label="${esc(ui('chapter'))} ${i + 1}: ${esc(t(c.label))}"></a></li>`).join('')}</ol></div>
      <p class="ch-now" aria-hidden="true"></p>`;
    chapter = -1;
    update();
  }

  // Scroll position inside the story, from 0 (first stop) to stops.length - 1 (last stop).
  // Each stop holds still for most of its share of the scroll and the change happens in the
  // middle 40%, so a card is never left half faded while the reader is still reading.
  function storyProgress() {
    const box = $('#story').getBoundingClientRect(), travel = box.height - window.innerHeight;
    const raw = travel > 0 ? Math.max(0, Math.min(1, -box.top / travel)) * (stops.length - 1) : 0;
    const base = Math.floor(raw), s = Math.max(0, Math.min(1, (raw - base - 0.3) / 0.4));
    return Math.min(stops.length - 1, base + s * s * (3 - 2 * s));
  }

  function jump(i) {
    const box = $('#story');
    const top = box.getBoundingClientRect().top + window.scrollY;
    const target = flat ? box.querySelector(`.stop[data-i="${i}"]`).getBoundingClientRect().top + window.scrollY - 90
      : top + (box.offsetHeight - window.innerHeight) * (i / (stops.length - 1));
    window.scrollTo({ top: target, behavior: calm ? 'auto' : 'smooth' });
  }

  function updateStory() {
    if (flat || !stops.length) return;
    const p = storyProgress(), current = Math.round(p);
    $$('#story .stop').forEach((el, i) => {
      const d = i - p, a = Math.min(Math.abs(d), 2);
      el.style.setProperty('--d', d.toFixed(3));
      el.style.setProperty('--a', a.toFixed(3));
      el.style.visibility = a > 1.2 ? 'hidden' : 'visible';
      el.classList.toggle('on', i === current);
      el.toggleAttribute('inert', i !== current);
    });
    $$('#story .story-years span').forEach((el, i) => el.classList.toggle('on', i === current));
    $$('#story .story-track button').forEach((el, i) => {
      el.classList.toggle('on', i === current);
      el.classList.toggle('done', i < current);
    });
    $('#story .story-fill').style.setProperty('--f', (p / (stops.length - 1)).toFixed(4));
  }

  function updateRail() {
    let now = 0;
    $$('[data-ch]').forEach((s) => { if (s.getBoundingClientRect().top < window.innerHeight * 0.45) now = +s.dataset.ch; });
    const page = document.documentElement.scrollHeight - window.innerHeight;
    const rail = $('#chapters');
    rail.style.setProperty('--p', page > 0 ? (window.scrollY / page).toFixed(4) : 0);
    rail.classList.toggle('show', now > 0);
    if (now === chapter) return;
    chapter = now;
    $$('#chapters a').forEach((a) => {
      const c = +a.dataset.c;
      a.classList.toggle('on', c === now);
      a.classList.toggle('done', c < now);
      if (c === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    if (now) $('#chapters .ch-now').textContent = `${pad(now)} / ${pad(P.ui.chapters.length)} · ${t(P.ui.chapters[now - 1].label)}`;
  }

  function update() { updateStory(); updateRail(); }

  return { render, update };
};
