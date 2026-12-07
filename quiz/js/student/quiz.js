/* student/quiz.js: quiz runner (timer, one question at a time, submit). SQL: save-attempt transaction */
QB.start(() => {
  const u = QB.requireStudent(); if (!u) return; const { esc, $ } = QB;
  const z = QB.by('quizzes', new URLSearchParams(location.search).get('id')), qs = z ? QB.qsOf(z.id) : [];
  if (!z || !qs.length) return QB.view('<p class="empty">Quiz not found. <a href="quizzes.html">Back to quizzes</a></p>');
  const run = { i: 0, ans: {}, start: Date.now(), end: Date.now() + z.time_limit_min * 60000, done: false };
  window.onbeforeunload = e => { if (!run.done) { e.preventDefault(); e.returnValue = ''; } };
  const draw = () => {
    const q = qs[run.i], c = QB.by('categories', z.category_id) || {}, n = Object.keys(run.ans).length;
    QB.view(`<div class="qhead"><div class="row sp"><span class="tag">${esc(c.icon)} ${esc(z.title)}</span><span class="timer" id="timer" role="timer" aria-label="Time left">--:--</span></div>
    <div class="bar" style="margin-top:10px" role="progressbar" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${n}" aria-label="Answered"><i style="width:${100 * n / qs.length}%"></i></div></div>
    <div class="qlayout"><div class="card"><fieldset><legend><span class="mu sm" style="display:block;font-weight:600">Question ${run.i + 1} of ${qs.length}</span>${esc(q.text)}</legend>
    ${q.options.map((o, k) => `<label class="opt"><input type="radio" name="a" value="${k}" ${run.ans[q.id] === k ? 'checked' : ''}><span>${esc(o)}</span><kbd>${k + 1}</kbd></label>`).join('')}</fieldset>
    <div class="qnav"><button class="btn o" type="button" data-act="prev" ${run.i ? '' : 'disabled'}>← Previous</button>${run.i < qs.length - 1 ? '<button class="btn" type="button" data-act="next">Next →</button>' : '<button class="btn" type="button" data-act="submit">Submit answers</button>'}</div></div>
    <aside class="card palette-card"><h3>Questions</h3><div class="pal">${qs.map((x, k) => `<button type="button" data-goto="${k}" class="${x.id in run.ans ? 'done' : ''}" ${k === run.i ? 'aria-current="true"' : ''} aria-label="Question ${k + 1}${x.id in run.ans ? ', answered' : ''}">${k + 1}</button>`).join('')}</div>
    <p class="mu sm" style="margin-top:12px">${n} of ${qs.length} answered</p><button class="btn o" style="width:100%" type="button" data-act="submit">Submit answers</button></aside></div>`, z.title);
    tick();
  };
  const finish = () => { if (run.done) return; run.done = true; clearInterval(timer); const secs = Math.min(Math.round((Date.now() - run.start) / 1000), z.time_limit_min * 60); const a = QB.addAttempt(u, z, qs, run.ans, secs); const dl = $('#dlg'); if (dl && dl.open) dl.close(); QB.go('student/result.html?id=' + a.id); };
  const tick = () => { const left = Math.max(0, Math.round((run.end - Date.now()) / 1000)), t = $('#timer'); if (t) { t.textContent = QB.mmss(left); t.classList.toggle('low', left <= 30 && left > 10); t.classList.toggle('crit', left <= 10); } if (left <= 0 && !run.done) { QB.toast("⏰ Time's up! Submitting your answers."); finish(); } };
  const timer = setInterval(tick, 250);
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act],[data-goto]'); if (!b || run.done) return;
    if (b.dataset.goto !== undefined) { run.i = +b.dataset.goto; return draw(); }
    if (b.dataset.act === 'prev') { run.i--; draw(); } else if (b.dataset.act === 'next') { run.i++; draw(); }
    else if (b.dataset.act === 'submit') { const un = qs.length - Object.keys(run.ans).length; if (await QB.confirm('Submit answers?', un ? `${un} question${un > 1 ? 's are' : ' is'} still unanswered.` : 'You answered every question.', 'Submit')) finish(); }
  });
  document.addEventListener('change', e => { if (e.target.name === 'a' && !run.done) { run.ans[qs[run.i].id] = +e.target.value; const n = Object.keys(run.ans).length; $('.bar > i').style.width = 100 * n / qs.length + '%'; const p = $(`.pal [data-goto="${run.i}"]`); p && p.classList.add('done'); } });
  document.addEventListener('keydown', e => {
    if (run.done || ($('#dlg') && $('#dlg').open)) return; const n = +e.key;
    if (n >= 1 && n <= 4 && qs[run.i].options[n - 1] !== undefined) { run.ans[qs[run.i].id] = n - 1; draw(); }
    if (e.key === 'ArrowRight' && run.i < qs.length - 1) { run.i++; draw(); } if (e.key === 'ArrowLeft' && run.i > 0) { run.i--; draw(); }
  });
  draw();
});
