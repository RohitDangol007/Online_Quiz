/* admin/categories.js: add and delete categories. SQL: admin CRUD (categories) */
(() => {
const QB = window.QB, A = QB.admin, esc = QB.esc;
A.panels.categories = () => { const d = QB.data();
  return `<div class="toolbar"><h3>Categories</h3><button class="btn" data-act="cat-new" type="button">➕ Add category</button></div><div class="card tw"><table><thead><tr><th>Icon</th><th>Name</th><th>Quizzes</th><th></th></tr></thead><tbody>${d.categories.map(c => `<tr><td data-label="Icon">${esc(c.icon)}</td><td data-label="Name">${esc(c.name)}</td><td data-label="Quizzes">${d.quizzes.filter(z => z.category_id === c.id).length}</td><td class="acts"><button class="btn d sm" data-act="cat-del" data-id="${c.id}" type="button">Delete</button></td></tr>`).join('')}</tbody></table></div>`; };
A.actions['cat-new'] = async () => {
  const d = QB.data(), r = await QB.modal(`<h3>Add category</h3><form>${A.field('name', 'Name', '', 'required maxlength="60"')}${A.field('icon', 'Emoji icon', '📘', 'required maxlength="4"')}<div class="row"><button class="btn o" type="button" data-close>Cancel</button><button class="btn" type="submit">Add</button></div></form>`);
  if (!r || !r.name.trim()) return; if (d.categories.some(c => c.name.toLowerCase() === r.name.trim().toLowerCase())) return QB.toast('That category already exists');
  d.categories.push({ id: QB.nid('categories'), name: r.name.trim(), icon: r.icon.trim() || '📘' }); QB.save(); QB.toast('Category added'); A.draw();
};
A.actions['cat-del'] = async (b, id) => { const d = QB.data(); if (d.quizzes.some(z => z.category_id === id)) return QB.toast('Delete or move its quizzes first'); if (await QB.confirm('Delete this category?', 'This cannot be undone.', 'Delete')) { d.categories = d.categories.filter(c => c.id !== id); QB.save(); A.draw(); } };
})();
