/* db.js: DATA LAYER. Every page reads and writes data only through this file.
   It stores data in localStorage so the site works by opening index.html. To use the real MySQL
   database, replace the functions here with fetch() calls to your backend (queries are in sql/04_queries.sql). */
(() => {
'use strict';
const QB = window.QB, KEY = 'quizblitz.v1', SKEY = 'quizblitz.session';
let DB = null;

async function hash(p) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('qb:' + p)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch { let h = 5381; for (const c of 'qb:' + p) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return 'x' + (h >>> 0).toString(16); }
}
async function load() {
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch { DB = null; }
  if (!DB) { DB = JSON.parse(JSON.stringify(QB.SEED)); for (const u of DB.users) { u.hash = await hash(u.pw); delete u.pw; } QB.save(); }
}
QB.data = () => DB;
QB.save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch {} };
QB.ready = load();

/* ----- small helpers ----- */
QB.nid = t => DB[t].reduce((m, x) => Math.max(m, x.id), 0) + 1;
QB.by = (t, id) => DB[t].find(x => x.id === +id);
QB.qsOf = id => DB.questions.filter(q => q.quiz_id === +id);
QB.pct = (s, t) => t ? Math.round(100 * s / t) : 0;
QB.mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
QB.fdate = d => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

/* ----- accounts (sql: users) ----- */
QB.me = () => { let s = null; try { s = JSON.parse(localStorage.getItem(SKEY)); } catch {} return s && DB.users.find(u => u.id === s.id) || null; };
QB.login = async (email, password, role) => {
  const h = await hash(password), u = DB.users.find(x => x.email === email.trim().toLowerCase() && x.hash === h && x.role === role);
  if (u) localStorage.setItem(SKEY, JSON.stringify({ id: u.id })); return u || null;
};
QB.register = async (name, email, password) => {
  email = email.trim().toLowerCase(); if (DB.users.some(u => u.email === email)) return null;
  const u = { id: QB.nid('users'), name: name.trim(), email, hash: await hash(password), role: 'student' };
  DB.users.push(u); QB.save(); localStorage.setItem(SKEY, JSON.stringify({ id: u.id })); return u;
};
QB.logout = () => localStorage.removeItem(SKEY);
QB.resetDemo = async () => { localStorage.removeItem(KEY); localStorage.removeItem(SKEY); await load(); };

/* ----- attempts and scores (sql: attempts, v_best_scores, v_leaderboard) ----- */
QB.best = (uid, qid) => DB.attempts.filter(a => a.user_id === uid && a.quiz_id === qid).reduce((m, a) => Math.max(m, a.score), -1);
QB.addAttempt = (user, quiz, qs, ans, secs) => {
  const a = { id: QB.nid('attempts'), user_id: user.id, quiz_id: quiz.id, score: qs.filter(q => ans[q.id] === q.correct).length, total: qs.length, seconds: secs, answers: { ...ans }, created_at: new Date().toISOString() };
  DB.attempts.push(a); QB.save(); return a;
};
QB.leaderboard = quizId => {
  const rows = DB.users.filter(u => u.role === 'student').map(u => {
    const qz = quizId ? [+quizId] : [...new Set(DB.attempts.filter(a => a.user_id === u.id).map(a => a.quiz_id))];
    const b = qz.map(q => QB.best(u.id, q)).filter(x => x >= 0);
    return { id: u.id, name: u.name, points: b.reduce((s, x) => s + x, 0), taken: b.length };
  }).filter(r => r.taken).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  let rank = 0, prev = null; rows.forEach((r, i) => { if (r.points !== prev) rank = i + 1; r.rank = rank; prev = r.points; });
  return rows;
};
})();
