/* student/history.js: my attempts and best score per quiz. SQL: my history query */
QB.start(() => {
  const u = QB.requireStudent(); if (!u) return; const { esc } = QB;
  const mine = QB.data().attempts.filter(a => a.user_id === u.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const qz = [...new Set(mine.map(a => a.quiz_id))].map(id => QB.by('quizzes', id)).filter(Boolean);
  QB.view(`<div class="page-head"><h2>📈 My performance</h2></div>${mine.length ? `<div class="card">${qz.map(z => { const b = Math.max(...mine.filter(a => a.quiz_id === z.id).map(a => QB.pct(a.score, a.total))); return `<div class="perf"><span class="mu">${esc(z.title)}</span><div class="bar"><i style="width:${b}%"></i></div><b>${b}%</b></div>`; }).join('')}</div>
  <div class="card tw" style="margin-top:16px"><table><thead><tr><th>Quiz</th><th>Score</th><th>Time</th><th>Date</th><th></th></tr></thead><tbody>${mine.map(a => `<tr><td data-label="Quiz">${esc((QB.by('quizzes', a.quiz_id) || { title: 'Deleted quiz' }).title)}</td><td data-label="Score">${a.score}/${a.total} (${QB.pct(a.score, a.total)}%)</td><td data-label="Time">${QB.mmss(a.seconds)}</td><td data-label="Date">${QB.fdate(a.created_at)}</td><td class="acts"><a class="btn o sm" href="result.html?id=${a.id}">Review</a></td></tr>`).join('')}</tbody></table></div>` : '<div class="card empty">No attempts yet. <a href="quizzes.html">Take your first quiz</a>.</div>'}`, 'My history');
});
