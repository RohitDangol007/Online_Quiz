/* admin/students.js: student list with attempts and average score. SQL: student list */
(() => {
const QB = window.QB;
QB.admin.panels.students = () => { const d = QB.data(), esc = QB.esc;
  return `<div class="card tw"><table><thead><tr><th>Student</th><th>Email</th><th>Attempts</th><th>Average</th></tr></thead><tbody>${d.users.filter(u => u.role === 'student').map(s => { const a = d.attempts.filter(x => x.user_id === s.id);
  return `<tr><td data-label="Student">${esc(s.name)}</td><td data-label="Email">${esc(s.email)}</td><td data-label="Attempts">${a.length}</td><td data-label="Average">${a.length ? Math.round(a.reduce((t, x) => t + QB.pct(x.score, x.total), 0) / a.length) + '%' : '—'}</td></tr>`; }).join('')}</tbody></table></div>`; };
})();
