// Command palette: Ctrl+K (or Cmd+K), plus a couple of hidden commands.
window.Palette = function (commands, secrets, getText, esc) {
  const $ = (s) => document.querySelector(s);
  const dialog = $('#palette'), input = $('#pInput'), list = $('#pList');
  let shown = [], active = 0;
  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  function render() {
    const query = plain(input.value.trim());
    const secret = secrets()[query];
    const words = query.split(/\s+/).filter(Boolean);
    shown = secret ? [secret] : commands().filter((c) => words.every((w) => plain(c.label + ' ' + (c.words || '')).includes(w)));
    active = Math.min(active, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length
      ? shown.map((c, i) => `<li role="option" id="p${i}" aria-selected="${i === active}"><span>${esc(c.label)}</span><small>${esc(c.hint || '')}</small></li>`).join('')
      : `<li class="none">${esc(getText('noResult'))}</li>`;
    input.setAttribute('aria-activedescendant', shown.length ? 'p' + active : '');
    list.querySelectorAll('[role="option"]').forEach((li, i) => (li.onclick = () => run(i)));
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  function run(i) {
    const command = shown[i];
    if (!command) return;
    dialog.close();
    command.run();
  }
  function open() {
    if (dialog.open) { dialog.close(); return; }
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    input.value = ''; active = 0;
    input.placeholder = getText('palette');
    dialog.showModal();
    render();
    input.focus();
  }
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % (shown.length || 1); render(); }
    if (e.key === 'Enter') { e.preventDefault(); run(active); }
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
  return open;
};
