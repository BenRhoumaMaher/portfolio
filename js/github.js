// Latest public repositories, read live from the GitHub API. The block stays hidden if it cannot be loaded.
window.GitHubActivity = function (P, getLang, esc) {
  const box = document.querySelector('#activity');
  const user = P.contact.github.replace(/\/+$/, '').split('/').pop();
  let repos = [];
  const cache = {
    get() { try { return JSON.parse(sessionStorage.getItem('repos')); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem('repos', JSON.stringify(v)); } catch (e) {} },
  };

  function render() {
    if (!repos.length) return;
    const lang = getLang();
    const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' });
    const own = repos.filter((r) => !r.fork && r.name !== user);
    box.innerHTML = `<h3>${esc(P.ui.activity[lang])}</h3><div class="repos">${own.slice(0, 6).map((r) => `<a class="glass" href="${esc(r.html_url)}" target="_blank" rel="noopener">
      <b>${esc(r.name)}</b><small>${r.language ? esc(r.language) + ' · ' : ''}${esc(date.format(new Date(r.pushed_at)))}</small></a>`).join('')}</div>
      <p><a href="${esc(P.contact.github)}?tab=repositories" target="_blank" rel="noopener">${repos.length} ${esc(P.ui.publicRepos[lang])} ↗</a></p>`;
    box.hidden = false;
  }

  const saved = cache.get();
  if (saved) repos = saved;
  else {
    fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((all) => {
        repos = all.map(({ name, html_url, language, pushed_at, fork }) => ({ name, html_url, language, pushed_at, fork }));
        cache.set(repos);
        render();
      })
      .catch(() => {});
  }
  return render;
};
