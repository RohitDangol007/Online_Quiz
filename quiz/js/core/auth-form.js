/* auth-form.js: validation shared by student login, student register and admin login. */
(() => {
'use strict';
const QB = window.QB;
QB.authForm = (form, onValid, { needName = false } = {}) => form.addEventListener('submit', async e => {
  e.preventDefault(); const v = Object.fromEntries(new FormData(form)), err = QB.$('.msg.err', form);
  const bad = m => { err.textContent = m; err.hidden = false; }; err.hidden = true;
  if (needName && !(v.name || '').trim()) return bad('Enter your name.');
  if (!/^\S+@\S+\.\S+$/.test((v.email || '').trim())) return bad('Enter a valid email address.');
  if ((v.password || '').length < 6) return bad('Password must be at least 6 characters.');
  await onValid(v, bad);
});
})();
