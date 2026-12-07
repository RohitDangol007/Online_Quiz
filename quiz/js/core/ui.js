/* ui.js: shared UI helpers. Header menu, theme toggle, toasts, dialogs, page guards, page start-up. */
(() => {
'use strict';
const QB = window.QB;
QB.root = document.body.dataset.root || '';            // '' for index.html, '../' inside student/ and admin/
QB.page = document.body.dataset.page || '';
QB.$ = (s, r = document) => r.querySelector(s);
QB.$$ = (s, r = document) => [...r.querySelectorAll(s)];
QB.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
QB.nav = QB.nav || (url => location.assign(url));            // normal navigation (link-like)
QB.redirect = QB.redirect || (url => location.replace(url));  // guard redirects (no back-button trap)
QB.go = path => QB.nav(QB.root + path);
const hostEl = (tag, id) => QB.$('#' + id) || document.body.appendChild(Object.assign(document.createElement(tag), { id }));

QB.toast = msg => { const box = hostEl('div', 'toasts'); box.className = 'toasts'; box.setAttribute('role', 'status'); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.append(t); setTimeout(() => t.remove(), 3200); };
QB.modal = html => {
  const d = hostEl('dialog', 'dlg'); d.innerHTML = `<div class="dlg">${html}</div>`;
  return new Promise(res => {
    const done = v => { res(v); d.close(); };
    d.onclose = () => res(null); d.onclick = e => { if (e.target === d) d.close(); };
    d.querySelectorAll('[data-close]').forEach(b => b.onclick = () => done(null));
    d.querySelectorAll('[data-yes]').forEach(b => b.onclick = () => done(true));
    const f = d.querySelector('form'); if (f) f.onsubmit = e => { e.preventDefault(); done(Object.fromEntries(new FormData(f))); };
    d.showModal(); const first = d.querySelector('input,select,textarea,button'); first && first.focus();
  });
};
QB.confirm = (title, text, yes = 'Confirm') => QB.modal(`<h3>${QB.esc(title)}</h3><p class="mu">${QB.esc(text)}</p><div class="row"><button class="btn o" type="button" data-close>Cancel</button><button class="btn" type="button" data-yes>${QB.esc(yes)}</button></div>`);

/* ----- guards: send visitors to the right login page ----- */
const here = () => location.pathname.split('/').slice(-2).join('/') + location.search;
QB.requireStudent = () => { const u = QB.me(); if (u && u.role === 'student') return u; QB.redirect(QB.root + 'student/login.html?next=' + encodeURIComponent(here())); return null; };
QB.requireAdmin = () => { const u = QB.me(); if (u && u.role === 'admin') return u; QB.redirect(QB.root + 'admin/login.html'); return null; };
QB.requireUser = () => { const u = QB.me(); if (u) return u; QB.redirect(QB.root + 'student/login.html?next=' + encodeURIComponent(here())); return null; };
QB.safeNext = n => /^(student|admin)\/[a-z-]+\.html(\?[\w=&.-]*)?$/.test(n || '') ? n : null;
QB.guestOnly = () => { const u = QB.me(); if (u) { QB.go(u.role === 'admin' ? 'admin/dashboard.html' : 'student/quizzes.html'); return false; } return true; };

/* ----- header ----- */
function renderNav() {
  const u = QB.me(), L = (p, t, k) => `<a href="${QB.root}${p}" ${k === QB.page ? 'aria-current="page"' : ''}>${t}</a>`;
  let h = L('index.html', 'Home', 'home');
  if (u && u.role === 'student') h += L('student/quizzes.html', 'Quizzes', 'quizzes') + L('leaderboard.html', 'Leaderboard', 'leaderboard') + L('student/history.html', 'My history', 'history');
  else if (u) h += L('admin/dashboard.html', 'Dashboard', 'dashboard') + L('leaderboard.html', 'Leaderboard', 'leaderboard');
  else h += L('leaderboard.html', 'Leaderboard', 'leaderboard') + L('student/login.html', 'Student login', 'login') + L('admin/login.html', 'Admin', 'admin-login');
  if (u) h += `<button class="link" data-logout type="button">Logout (${QB.esc(u.name.split(' ')[0])})</button>`;
  QB.$('#menu').innerHTML = h;
}
function themeIcon() { QB.$('#themeBtn').textContent = document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙'; }
QB.$('#themeBtn').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('quizblitz.theme', t); } catch {} themeIcon(); };
QB.$('#menuBtn').onclick = () => { const o = QB.$('#menu').classList.toggle('open'); QB.$('#menuBtn').setAttribute('aria-expanded', o); };
document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) { QB.logout(); QB.toast('Logged out'); setTimeout(() => QB.go('index.html'), 250); } });

/* ----- page start-up: wait for data, draw the header, then run the page's own code ----- */
QB.start = async init => { await QB.ready; renderNav(); themeIcon(); await init(); };
QB.view = (html, title) => { QB.$('#app').innerHTML = html; if (title) document.title = title + ' · QuizBlitz'; window.scrollTo(0, 0); };
})();
