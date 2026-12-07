/* student/result.js: score and answer review. SQL: result review query */
QB.start(() => {
  const u = QB.requireUser(); if (!u) return; const { esc } = QB, a = QB.by('attempts', new URLSearchParams(location.search).get('id'));
  if (!a || (a.user_id !== u.id && u.role !== 'admin')) return QB.view('<p class="empty">Result not found. <a href="quizzes.html">Back to quizzes</a></p>');
  const z = QB.by('quizzes', a.quiz_id) || { title: 'Deleted quiz' }, p = QB.pct(a.score, a.total), qs = QB.qsOf(a.quiz_id);
  const msg = p >= 90 ? 'Outstanding! 🎉' : p >= 70 ? 'Great job! 👏' : p >= 50 ? 'Good effort, keep practising.' : 'Keep going, you will get there.';
  QB.view(`<div class="card center"><h2>${esc(z.title)}</h2><div class="ring" style="--p:${p}" role="img" aria-label="${p} percent"><div>${p}%</div></div><h3>${a.score} / ${a.total} correct</h3><p class="mu">${msg} · Time ${QB.mmss(a.seconds)}</p>
  <div class="row c"><a class="btn" href="../leaderboard.html">🏆 Leaderboard</a>${QB.by('quizzes', a.quiz_id) ? `<a class="btn o" href="quiz.html?id=${a.quiz_id}">Retry</a>` : ''}<a class="btn o" href="quizzes.html">All quizzes</a></div></div>
  <h2 style="margin-top:28px">Answer review</h2>${a.answers ? qs.map((q, k) => { const s = a.answers[q.id], ok = s === q.correct;
  return `<div class="card rev ${ok ? 'ok' : 'bad'}"><div class="row sp"><b>${k + 1}. ${esc(q.text)}</b><span class="tag ${ok ? 'ok' : 'bad'}">${ok ? '✔ Correct' : s === undefined ? '✖ Skipped' : '✖ Wrong'}</span></div><p class="sm" style="margin:8px 0 0">Your answer: <b>${s === undefined ? '—' : esc(q.options[s] ?? '—')}</b>${ok ? '' : `<br>Correct answer: <b>${esc(q.options[q.correct])}</b>`}</p></div>`; }).join('') : '<p class="mu">Detailed review is not stored for sample attempts.</p>'}`, 'Result');
});
