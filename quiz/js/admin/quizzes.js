/* admin/quizzes.js: add, edit, delete quizzes. SQL: admin CRUD (quizzes) */
(() => {
const QB = window.QB, A = QB.admin, esc = QB.esc;
A.panels.quizzes = () => { const d = QB.data();
  return `<div class="toolbar"><h3>Manage quizzes</h3><button class="btn" data-act="quiz-new" type="button">➕ Add quiz</button></div><div class="card tw"><table><thead><tr><th>Quiz</th><th>Category</th><th>Questions</th><th>Time</th><th></th></tr></thead><tbody>${d.quizzes.map(z => { const c = QB.by('categories', z.category_id) || {};
  return `<tr><td data-label="Quiz">${esc(z.title)}</td><td data-label="Category">${esc(c.icon)} ${esc(c.name)}</td><td data-label="Questions">${QB.qsOf(z.id).length}</td><td data-label="Time">${z.time_limit_min} min</td><td class="acts"><button class="btn o sm" data-act="quiz-q" data-id="${z.id}" type="button">Questions</button><button class="btn o sm" data-act="quiz-edit" data-id="${z.id}" type="button">Edit</button><button class="btn d sm" data-act="quiz-del" data-id="${z.id}" type="button">Delete</button></td></tr>`; }).join('')}</tbody></table></div>`; };
async function form(z) {
  const d = QB.data(), r = await QB.modal(`<h3>${z ? 'Edit quiz' : 'Add quiz'}</h3><form>${A.field('title', 'Title', z?.title, 'required maxlength="120"')}${A.field('description', 'Description', z?.description, 'maxlength="255"')}
  <label class="f" for="category_id">Category</label><select id="category_id" name="category_id">${d.categories.map(c => `<option value="${c.id}" ${z && z.category_id === c.id ? 'selected' : ''}>${esc(c.icon)} ${esc(c.name)}</option>`).join('')}</select>
  <label class="f" for="time_limit_min">Time limit (minutes)</label><input id="time_limit_min" name="time_limit_min" type="number" min="1" max="180" value="${z ? z.time_limit_min : 5}" required>
  <div class="row"><button class="btn o" type="button" data-close>Cancel</button><button class="btn" type="submit">Save</button></div></form>`);
  if (!r || !r.title.trim()) return; const v = { title: r.title.trim(), description: (r.description || '').trim(), category_id: +r.category_id, time_limit_min: Math.max(1, +r.time_limit_min || 5) };
  if (z) Object.assign(z, v); else d.quizzes.push({ id: QB.nid('quizzes'), ...v }); QB.save(); QB.toast('Quiz saved'); A.draw();
}
A.actions['quiz-new'] = () => form();
A.actions['quiz-edit'] = (b, id) => form(QB.by('quizzes', id));
A.actions['quiz-q'] = (b, id) => { A.quizId = id; A.tab = 'questions'; location.hash = 'questions'; };
A.actions['quiz-del'] = async (b, id) => { if (await QB.confirm('Delete this quiz?', 'Its questions and all attempts will be deleted too.', 'Delete')) { const d = QB.data(); d.quizzes = d.quizzes.filter(z => z.id !== id); d.questions = d.questions.filter(q => q.quiz_id !== id); d.attempts = d.attempts.filter(a => a.quiz_id !== id); QB.save(); QB.toast('Quiz deleted'); A.draw(); } };
})();
