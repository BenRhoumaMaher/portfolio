// Latest merged pull request in the Symfony organization, read live from the GitHub API.
// The one saved in data.js stays on the page if it cannot be loaded.
window.Contribution = function (P, getLang, esc) {
  const box = document.querySelector('#contribution');
  const { label, latestLabel, codeLabel, codeLinks, org } = P.openSource;
  const logo = window.LOGOS.find((l) => l.name === 'Symfony').path;
  const user = P.contact.github.replace(/\/+$/, '').split('/').pop();
  let latest = P.openSource.latest;
  const cache = {
    get() { try { return JSON.parse(sessionStorage.getItem('contribution')); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem('contribution', JSON.stringify(v)); } catch (e) {} },
  };

  // A pull request without its own link in data.js opens on its changed files.
  function render() {
    const lang = getLang();
    box.innerHTML = `<a href="${esc(latest.url)}" target="_blank" rel="noopener"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${logo}"/></svg>${esc(label[lang])}</b>
      <small>${esc(latestLabel[lang])} ${esc(latest.title.replace(/`/g, ''))} ↗</small></a>
      <a class="code" href="${esc(codeLinks[latest.url] || latest.url + '/files')}" target="_blank" rel="noopener">${esc(codeLabel[lang])} ↗</a>`;
  }

  const saved = cache.get();
  if (saved) latest = saved;
  else {
    const query = encodeURIComponent(`author:${user} org:${org} is:pr is:merged`);
    fetch(`https://api.github.com/search/issues?q=${query}&sort=updated&order=desc&per_page=30`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(({ items }) => {
        if (!items.length) return;
        // The API cannot sort by merge date, and a new comment moves an old pull request to the top.
        const newest = items.reduce((a, b) => (b.pull_request.merged_at > a.pull_request.merged_at ? b : a));
        latest = { title: newest.title, url: newest.html_url };
        cache.set(latest);
        render();
      })
      .catch(() => {});
  }
  return render;
};
