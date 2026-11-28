// Experience: the duration line under the role, and the career drawn as a git graph.
window.Experience = (function () {
  // Months from "YYYY-MM" to "YYYY-MM", both included. A missing end means today.
  function months(from, to, now = new Date()) {
    const [fy, fm] = from.split('-').map(Number);
    const [ty, tm] = to ? to.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
    return Math.max(0, (ty - fy) * 12 + tm - fm + 1);
  }
  function format(total, lang) {
    const y = Math.floor(total / 12), m = total % 12;
    const word = lang === 'fr' ? { y: ['an', 'ans'], m: ['mois', 'mois'] } : { y: ['year', 'years'], m: ['month', 'months'] };
    const part = (n, w) => (n ? `${n} ${w[n > 1 ? 1 : 0]}` : '');
    return [part(y, word.y), part(m, word.m)].filter(Boolean).join(' ');
  }
  const total = (jobs, type) => jobs.filter((j) => j.type === type).reduce((n, j) => n + months(j.from, j.to), 0);

  function summary(P, lang) {
    return `${format(total(P.experience, 'job'), lang)} ${P.ui.fullTime[lang]} · ${format(total(P.experience, 'intern'), lang)} ${P.ui.internships[lang]}`;
  }

  // Newest first. Full-time work is a branch off main; internships and diplomas are commits on main.
  function graph(P, lang, esc) {
    const commits = [
      ...P.experience.map((job) => ({ at: job.to || '9999-99', job })),
      ...P.education.map((study) => ({ at: study.graduated, study })),
    ].sort((a, b) => b.at.localeCompare(a.at));
    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return commits.map(({ job, study }) => {
      if (study) return `<li class="commit tag reveal"><p class="ref"><span class="chip">tag: ${esc(study.graduated)}</span> ${esc(study.degree[lang])}</p></li>`;
      const branch = job.type === 'job';
      return `<li class="commit job reveal ${branch ? 'branch' : ''}">
        <p class="ref">${branch ? `<span class="chip head">HEAD → feat/${esc(slug(job.company))}</span> ` : ''}<code>${branch ? 'feat' : 'intern'}(${esc(slug(job.company))}): ${esc(job.role[lang])}</code></p>
        <article class="glass">
          <header><h3>${esc(job.company)}</h3><time>${esc(job.date[lang])} · ${esc(format(months(job.from, job.to), lang))}</time></header>
          <p class="jr">${esc(job.role[lang])}</p>
          <ul>${job.points[lang].map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          <div class="tools">${job.tools.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
        </article></li>`;
    }).join('');
  }

  return { months, format, summary, graph };
})();
