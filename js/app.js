// Builds the page from data.js and runs the interactions.
(function () {
  const P = window.PORTFOLIO;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = (path) => encodeURI(path);
  const store = {
    get() { try { return localStorage.getItem('lang'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('lang', v); } catch (e) {} },
  };
  let lang = store.get() === 'fr' ? 'fr' : 'en';
  const t = (value) => (typeof value === 'string' ? value : value[lang]);
  const ui = (key) => t(P.ui[key]);

  const ICONS = {
    email: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 7 9-7"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v6M8 7.5v.01M12 17v-6m0 2.5c.6-1.6 4-2 4 .8V17"/>',
    github: '<path d="M9 19c-4.5 1.4-4.5-2.2-6-2.7m12 5v-3.4a3 3 0 0 0-.8-2.3c2.8-.3 5.8-1.4 5.8-6.2a4.8 4.8 0 0 0-1.3-3.3 4.5 4.5 0 0 0-.1-3.3s-1.1-.3-3.5 1.3a12 12 0 0 0-6.4 0C6.3 2.500 5.2 2.800 5.200 2.800a4.500 4.500 0 0 0-.1 3.300 4.800 4.800 0 0 0-1.300 3.300c0 4.800 3 5.900 5.800 6.200a3 3 0 0 0-.8 2.300v3.400"/>',
    whatsapp: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.300z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l.8-1.600-2.300-1.100-1 1c-1.300-.5-2.300-1.500-2.800-2.800l1-1L10.100 7.200z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500v.01"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  // ---------- reveal on scroll ----------
  const seen = 'IntersectionObserver' in window && !calm
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: 0.15 })
    : null;
  const reveal = () => $$('.reveal:not(.in)').forEach((el) => (seen ? seen.observe(el) : el.classList.add('in')));

  // ---------- static sections ----------
  function renderText() {
    document.documentElement.lang = lang;
    $$('[data-ui]').forEach((el) => (el.textContent = ui(el.dataset.ui)));
    const [first, ...rest] = P.name.split(' ');
    $('[data-field="first"]').textContent = first;
    $('[data-field="last"]').textContent = rest.join(' ');
    $('[data-field="role"]').innerHTML = `${esc(t(P.role))} <span>${esc(t(P.employer.at))} <a class="employer" href="${esc(P.employer.url)}" target="_blank" rel="noopener">${esc(P.employer.name)}</a></span>`;
    $('[data-field="tagline"]').textContent = t(P.tagline);
    $('#cv').href = P.cv[lang];
    $('#toTop').setAttribute('aria-label', ui('top'));
    $('#navLinks').innerHTML = Object.entries(P.ui.nav).map(([id, label]) => `<li><a href="#${id}">${esc(t(label))}</a></li>`).join('');
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  }

  function renderJobs() {
    $('#jobs').innerHTML = window.Experience.graph(P, lang, esc);
  }

  function renderAbout() {
    $('#xp').textContent = window.Experience.summary(P, lang);
    $('#available').hidden = !P.about.available;
    $('#available').textContent = t(P.about.availableLabel);
    $('#aboutTitle').textContent = t(P.about.title);
    $('#aboutText').innerHTML = P.about.text[lang].map((p) => `<p>${esc(p)}</p>`).join('');
  }

  function renderEducation() {
    $('#studies').innerHTML = P.education.map((s) => `<div class="study"><b>${esc(t(s.school))}</b><small>${esc(t(s.degree))}</small><em>${esc(t(s.date))}</em></div>`).join('');
    $('#certs').innerHTML = P.certifications.map((c) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a></li>`).join('');
  }

  function renderContact() {
    const c = P.contact;
    const link = (href, name, label, value) => `<a class="glass reveal" href="${esc(href)}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${icon(name)}<span><small>${label}</small>${esc(value)}</span></a>`;
    $('#contactList').innerHTML = link('mailto:' + c.email, 'email', 'Email', c.email)
      + link('tel:' + c.phone.replace(/\s/g, ''), 'phone', lang === 'fr' ? 'Téléphone' : 'Phone', c.phone)
      + link(c.linkedin, 'linkedin', 'LinkedIn', 'maherbenrhouma') + link(c.github, 'github', 'GitHub', 'BenRhoumaMaher');
    $('#socials').innerHTML = ['whatsapp', 'instagram'].map((n) => `<a href="${esc(c[n])}" target="_blank" rel="noopener" aria-label="${n}">${icon(n)}</a>`).join('');
  }

  // ---------- project rail ----------
  let filter = null, list = P.projects, index = 0, slide = 0;
  const hue = (name) => 200 + ([...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 90);

  function renderRail() {
    list = filter ? P.projects.filter((p) => p.tags.includes(filter)) : P.projects;
    index = 0;
    $('#rail').innerHTML = list.map((p, i) => `<div class="card" data-i="${i}">${p.images.length
      ? `<img src="${src(p.images[0])}" alt="${esc(p.name)}" loading="lazy">`
      : `<div class="art" style="--h:${hue(p.name)};--x:${20 + hue(p.name) % 60}%">${icon('github')}<b>${esc(p.name)}</b></div>`}</div>`).join('')
      + `<button type="button" class="arrow l" aria-label="${esc(ui('prev'))}">‹</button><button type="button" class="arrow r" aria-label="${esc(ui('next'))}">›</button>`;
    $$('#rail .card').forEach((card) => (card.onclick = () => { if (swiped) return; const i = +card.dataset.i; if (i !== index) go(i); else if (list[i].images.length) open(list[i], slide); else openStudy(list[i]); }));
    $('#rail .arrow.l').onclick = () => go(index - 1);
    $('#rail .arrow.r').onclick = () => go(index + 1);
    go(0);
  }

  function go(to) {
    const n = list.length;
    const previous = $('#rail .card.active img');
    if (previous) previous.src = src(list[index].images[0]);
    index = ((to % n) + n) % n; slide = 0;
    const narrow = window.innerWidth < 700;
    $$('#rail .card').forEach((card) => {
      // Shortest way round the circle, so the rail loops.
      let o = +card.dataset.i - index;
      if (o > n / 2) o -= n; if (o < -n / 2) o += n;
      const a = Math.abs(o), s = o === 0 ? 1 : Math.max(0.42, 0.72 - (a - 1) * 0.14);
      const x = o === 0 ? 0 : Math.sign(o) * (narrow ? 46 + (a - 1) * 12 : 62 + (a - 1) * 30);
      card.style.transform = `translate(-50%,-50%) translateX(${x}%) scale(${s}) rotateY(${-Math.sign(o) * 18}deg)`;
      card.style.zIndex = 10 - a;
      card.style.opacity = a > 2 ? 0 : 1;
      card.style.pointerEvents = a > 2 ? 'none' : 'auto';
      card.style.filter = a ? `saturate(.5) brightness(${0.75 - a * 0.22})` : 'none';
      card.classList.toggle('active', o === 0);
    });
    const p = list[index];
    $('#info').innerHTML = `<h3>${esc(p.name)}</h3><div class="tools">${p.tags.map((x) => `<span>${esc(x)}</span>`).join('')}${p.images.length ? `<span>${p.images.length} ${esc(ui('screens'))}</span>` : `<span>${esc(ui('repo'))}</span>`}</div>
      <div class="actions"><button type="button" class="btn" id="openStudy">${esc(ui('study'))}</button>${p.images.length ? `<button type="button" class="btn ghost" id="openGallery">${esc(ui('gallery'))}</button>` : ''}${p.github ? `<a class="btn ghost" href="${esc(p.github)}" target="_blank" rel="noopener">${esc(ui('github'))} ↗</a>` : ''}</div>`;
    $('#openStudy').onclick = () => openStudy(p);
    const button = $('#openGallery');
    if (button) button.onclick = () => open(p, slide);
  }

  // The front card plays through its screenshots while it is on screen.
  let railVisible = false;
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => (railVisible = e[0].isIntersecting), { threshold: 0.4 }).observe($('#rail'));
  if (!calm) setInterval(() => {
    const p = list[index], img = $('#rail .card.active img');
    if (!railVisible || !img || document.querySelector('dialog[open]') || document.hidden || $('#rail').matches(':hover')) return;
    const next = (slide + 1) % p.images.length;
    const preload = new Image();
    preload.onload = () => { if (list[index] !== p || !img.isConnected) return; img.style.opacity = 0; setTimeout(() => { slide = next; img.src = preload.src; img.style.opacity = 1; }, 350); };
    preload.src = src(p.images[next]);
  }, 3200);

  let startX = null, swiped = false;
  $('#rail').addEventListener('pointerdown', (e) => { startX = e.clientX; swiped = false; });
  $('#rail').addEventListener('pointerup', (e) => {
    // A swipe must not also count as a click on the card under the finger.
    swiped = startX !== null && Math.abs(e.clientX - startX) > 50;
    if (swiped) go(index + (e.clientX < startX ? 1 : -1));
    startX = null;
  });
  $('#rail').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(index + 1); if (e.key === 'ArrowLeft') go(index - 1); });

  function renderProjectFilters() {
    const tags = [...new Set(P.projects.flatMap((p) => p.tags))];
    $('#projectFilters').innerHTML = [null, ...tags].map((x) => `<button type="button" data-tag="${x || ''}" aria-pressed="${filter === x}">${esc(x || ui('all'))} · ${x ? P.projects.filter((p) => p.tags.includes(x)).length : P.projects.length}</button>`).join('');
    $$('#projectFilters button').forEach((b) => (b.onclick = () => { filter = b.dataset.tag || null; renderProjectFilters(); renderRail(); }));
  }

  // ---------- gallery ----------
  let gallery = [], shot = 0;
  const glitchTo = window.Glitch($('#lbStage'), $('#lbImg'), $('#lbGlitch'), $('#lbTag'));
  const fileName = (path) => path.split('/').pop().replace(/\.\w+$/, '');
  function show(i) {
    const direction = i < shot ? -1 : 1;
    shot = (i + gallery.length) % gallery.length;
    glitchTo(src(gallery[shot]), `SYS://${String(shot + 1).padStart(3, '0')} · ${fileName(gallery[shot]).slice(0, 34)}`, direction);
    $('#lbImg').alt = `${$('#lbTitle').textContent} ${shot + 1}`;
    $('#lbCount').textContent = `${shot + 1} / ${gallery.length}`;
    $$('#lbThumbs button').forEach((b, n) => b.setAttribute('aria-current', n === shot));
    $$('#lbThumbs button')[shot].scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function open(project, at) {
    gallery = project.images;
    $('#lbTitle').textContent = project.name;
    $('#lbThumbs').innerHTML = gallery.map((g, n) => `<button type="button" data-n="${n}" aria-label="${n + 1}"><img src="${src(g)}" alt="" loading="lazy"></button>`).join('');
    $$('#lbThumbs button').forEach((b) => (b.onclick = () => show(+b.dataset.n)));
    $('#lbImg').removeAttribute('src');
    $('#lightbox').showModal();
    shot = at || 0;
    show(shot);
  }
  $('#lbClose').onclick = () => $('#lightbox').close();
  $('#lbPrev').onclick = () => show(shot - 1);
  $('#lbNext').onclick = () => show(shot + 1);
  $('#lightbox').addEventListener('click', (e) => { if (e.target === $('#lightbox')) $('#lightbox').close(); });
  // The mouse wheel and a swipe move between screenshots too.
  let wheelLock = 0;
  $('#lbStage').addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 8 || Date.now() - wheelLock < 480) return;
    wheelLock = Date.now();
    show(shot + (delta > 0 ? 1 : -1));
  }, { passive: false });
  let touchX = null;
  $('#lbStage').addEventListener('pointerdown', (e) => (touchX = e.clientX));
  $('#lbStage').addEventListener('pointerup', (e) => { if (touchX !== null && Math.abs(e.clientX - touchX) > 45) show(shot + (e.clientX < touchX ? 1 : -1)); touchX = null; });
  $('#lightbox').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(shot + 1); if (e.key === 'ArrowLeft') show(shot - 1); });

  // ---------- skills ----------
  let group = null;
  function renderSkills() {
    let i = 0;
    $('#cloud').innerHTML = P.skills.map((g) => g.items.map((s) => `<span class="skill ${group && group !== g.id ? 'dim' : ''}" style="--i:${i++}">${esc(s)}</span>`).join('')).join('');
    $('#skillFilters').innerHTML = [{ id: '', label: P.ui.all }, ...P.skills].map((g) => `<button type="button" data-g="${g.id}" aria-pressed="${(group || '') === g.id}">${esc(t(g.label))}</button>`).join('');
    $$('#skillFilters button').forEach((b) => (b.onclick = () => { group = b.dataset.g || null; renderSkills(); }));
  }

  // ---------- scroll ----------
  function onScroll() {
    const y = window.scrollY;
    $('.nav').classList.toggle('solid', y > 30);
    $('#toTop').classList.toggle('show', y > window.innerHeight * 0.8);
    const box = $('.timeline').getBoundingClientRect();
    // The full log is folded by default, so the timeline has no height until it is opened.
    if (box.height) $('#lineFill').style.height = Math.max(0, Math.min(1, (window.innerHeight * 0.65 - box.top) / box.height)) * 100 + '%';
    story.update();
    let current = '';
    $$('main section').forEach((s) => { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) current = s.id; });
    $$('#navLinks a').forEach((a) => a.classList.toggle('on', a.hash === '#' + current));
  }

  // ---------- case studies, GitHub and command palette ----------
  const getLang = () => lang;
  const openStudy = window.Study(P, getLang, esc);
  const story = window.Story(P, getLang, esc, openStudy);
  const renderActivity = window.GitHubActivity(P, getLang, esc);
  const renderContribution = window.Contribution(P, getLang, esc);

  let toastTimer = 0;
  function toast(message) {
    $('#toast').textContent = message;
    $('#toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($('#toast').hidden = true), 3500);
  }
  const visit = (id) => document.getElementById(id).scrollIntoView();
  const external = (url) => window.open(url, '_blank', 'noopener');
  const setLang = (value) => { lang = value; store.set(lang); render(); };
  function copyEmail() {
    const email = P.contact.email;
    const done = () => toast(`${ui('copied')}: ${email}`);
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, () => toast(email)); else toast(email);
  }
  function downloadCv() { $('#cv').click(); }

  const commands = () => [
    ...Object.entries(P.ui.nav).map(([id, label]) => ({ label: t(label), hint: 'section', words: 'go ' + id, run: () => visit(id) })),
    ...P.projects.map((p) => ({ label: p.name, hint: t(P.ui.study), words: 'project ' + p.tags.join(' '), run: () => openStudy(p) })),
    { label: ui('downloadCv'), hint: 'PDF', words: 'cv resume', run: downloadCv },
    { label: lang === 'fr' ? 'Copier l’e-mail' : 'Copy email', words: 'contact mail', run: copyEmail },
    { label: 'GitHub', hint: '↗', run: () => external(P.contact.github) },
    { label: 'LinkedIn', hint: '↗', run: () => external(P.contact.linkedin) },
    { label: lang === 'fr' ? 'Switch to English' : 'Passer en français', words: 'language langue', run: () => setLang(lang === 'fr' ? 'en' : 'fr') },
  ];
  // Only shown when typed exactly.
  const secrets = () => ({
    'sudo hire maher': { label: 'sudo hire maher', hint: '↵', run: () => { toast(lang === 'fr' ? 'Permission accordée. Ouverture du contact…' : 'Permission granted. Opening contact…'); visit('contact'); } },
    whoami: { label: 'whoami', hint: '↵', run: () => toast(`${P.name} · ${t(P.role)} · ${window.Experience.summary(P, lang)}`) },
    'git blame': { label: 'git blame', hint: '↵', run: () => toast(lang === 'fr' ? 'C’était sûrement le cache.' : 'It was probably the cache.') },
  });
  const openPalette = window.Palette(commands, secrets, ui, esc);
  $('#cmd').onclick = openPalette;

  function render() {
    renderText(); renderAbout(); renderContribution(); renderJobs(); story.render(); renderProjectFilters(); renderRail(); renderSkills(); renderEducation(); renderContact(); renderActivity(); reveal(); onScroll();
  }

  $$('.lang button').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
  $('#toTop').onclick = () => window.scrollTo({ top: 0 });
  $('#year').textContent = new Date().getFullYear();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { onScroll(); go(index); });
  render();
})();
