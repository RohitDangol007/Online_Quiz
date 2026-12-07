/* student/quizzes.js: quiz list with category filter and search. SQL: quiz list query */
QB.start(() => {
  const u = QB.requireStudent(); if (!u) return; const { esc, $ } = QB, d = QB.data(); let cat = 0, q = '';
  $('#chips').innerHTML = `<button class="pill" data-cat="0">All</button>` + d.categories.map(c => `<button class="pill" data-cat="${c.id}">${esc(c.icon)} ${esc(c.name)}</button>`).join('');
  const draw = () => {
    $$('#chips .pill').forEach(b => b.setAttribute('aria-pressed', +b.dataset.cat === cat));
    const list = d.quizzes.filter(z => (!cat || z.category_id === cat) && z.title.toLowerCase().includes(q.toLowerCase()));
    $('#qlist').innerHTML = list.length ? list.map(z => { const c = QB.by('categories', z.category_id) || {}, n = QB.qsOf(z.id).length, b = QB.best(u.id, z.id);
      return `<article class="card hover stack"><div class="row sp"><span class="tag">${esc(c.icon)} ${esc(c.name)}</span>${b >= 0 ? `<span class="tag ok">Best ${b}/${n}</span>` : ''}</div><h3>${esc(z.title)}</h3><p class="mu">${esc(z.description)}</p><p class="mu sm">${n} questions · ${z.time_limit_min} min</p>
      ${n ? `<a class="btn" href="quiz.html?id=${z.id}">${b >= 0 ? 'Retry quiz' : 'Start quiz'}</a>` : '<span class="mu sm">No questions yet</span>'}</article>`; }).join('') : '<p class="empty" style="grid-column:1/-1">No quizzes match your search.</p>';
  };
  const $$ = QB.$$; $('#chips').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { cat = +b.dataset.cat; draw(); } };
  $('#qs').oninput = e => { q = e.target.value; draw(); }; draw();
});
