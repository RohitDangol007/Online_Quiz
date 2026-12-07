/* admin/dashboard.js: starts the dashboard. Loaded last, after admin-core.js and the panel files. */
QB.start(() => {
  if (!QB.requireAdmin()) return; const A = QB.admin;
  const fromHash = () => { const t = location.hash.slice(1); if (A.panels[t]) A.tab = t; A.draw(); };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'); if (t) { location.hash = t.dataset.tab; return; }
    const b = e.target.closest('[data-act]'); if (b && A.actions[b.dataset.act]) A.actions[b.dataset.act](b, +b.dataset.id);
  });
  window.addEventListener('hashchange', fromHash); fromHash();
});
