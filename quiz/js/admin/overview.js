/* admin/overview.js: counters and average score per quiz. SQL: dashboard counters, average per quiz */
(() => {
const QB = window.QB;
QB.admin.panels.overview = () => {
  const d = QB.data(), esc = QB.esc, stu = d.users.filter(u => u.role === 'student');
  const avg = d.quizzes.map(z => { const a = d.attempts.filter(x => x.quiz_id === z.id); return [z.title, a.length ? Math.round(a.reduce((s, x) => s + QB.pct(x.score, x.total), 0) / a.length) : 0]; });
  return `<div class="grid s">${[['Students', stu.length], ['Quizzes', d.quizzes.length], ['Questions', d.questions.length], ['Attempts', d.attempts.length]].map(s => `<div class="card"><span class="mu">${s[0]}</span><div class="stat">${s[1]}</div></div>`).join('')}</div>
  <div class="card" style="margin-top:16px"><h3>Average score per quiz</h3>${avg.map(a => `<div class="perf"><span class="mu">${esc(a[0])}</span><div class="bar"><i style="width:${a[1]}%"></i></div><b>${a[1]}%</b></div>`).join('')}</div>
  <p style="margin-top:16px"><button class="btn d sm" data-act="reset" type="button">Reset demo data</button></p>`;
};
QB.admin.actions.reset = async () => { if (await QB.confirm('Reset demo data?', 'All quizzes, users and attempts return to the starting sample data.', 'Reset')) { await QB.resetDemo(); QB.go('index.html'); } };
})();
