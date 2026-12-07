/* admin/questions.js: add, edit, delete questions. SQL: admin CRUD (questions, options) */
(() => {
const QB = window.QB, A = QB.admin, esc = QB.esc;
A.panels.questions = () => { const d = QB.data(); if (!A.quizId || !QB.by('quizzes', A.quizId)) A.quizId = d.quizzes[0] ? d.quizzes[0].id : 0; const qs = QB.qsOf(A.quizId);
  return `<div class="toolbar"><div><label class="sr-only" for="qsel">Quiz</label><select id="qsel">${d.quizzes.map(z => `<option value="${z.id}" ${z.id === A.quizId ? 'selected' : ''}>${esc(z.title)}</option>`).join('')}</select></div><button class="btn" data-act="q-new" type="button" ${A.quizId ? '' : 'disabled'}>➕ Add question</button></div>
  <div class="card tw">${qs.length ? `<table><thead><tr><th>#</th><th>Question</th><th>Correct answer</th><th></th></tr></thead><tbody>${qs.map((q, k) => `<tr><td data-label="#">${k + 1}</td><td data-label="Question">${esc(q.text)}</td><td data-label="Correct">${esc(q.options[q.correct])}</td><td class="acts"><button class="btn o sm" data-act="q-edit" data-id="${q.id}" type="button">Edit</button><button class="btn d sm" data-act="q-del" data-id="${q.id}" type="button">Delete</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty">No questions yet.</p>'}</div>`; };
async function form(q) {
  const r = await QB.modal(`<h3>${q ? 'Edit question' : 'Add question'}</h3><form>${A.field('text', 'Question', q?.text, 'required maxlength="500"')}
  <fieldset><legend class="f" style="margin-top:14px;font-size:.9rem">Options (select the correct one)</legend>${'ABCD'.split('').map((l, k) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:8px"><input type="radio" name="correct" value="${k}" aria-label="Option ${l} is correct" ${(q ? q.correct : 0) === k ? 'checked' : ''} style="width:20px;height:20px;flex:none"><input type="text" name="o${k}" placeholder="Option ${l}" value="${esc(q?.options[k])}" required maxlength="255" aria-label="Option ${l}"></div>`).join('')}</fieldset>
  <div class="row"><button class="btn o" type="button" data-close>Cancel</button><button class="btn" type="submit">Save</button></div></form>`);
  if (!r) return; const o = [r.o0, r.o1, r.o2, r.o3].map(x => (x || '').trim()); if (!r.text.trim() || o.some(x => !x)) return QB.toast('Fill in the question and all four options');
  const v = { text: r.text.trim(), options: o, correct: +r.correct }; if (q) Object.assign(q, v); else QB.data().questions.push({ id: QB.nid('questions'), quiz_id: A.quizId, ...v }); QB.save(); QB.toast('Question saved'); A.draw();
}
A.actions['q-new'] = () => form();
A.actions['q-edit'] = (b, id) => form(QB.by('questions', id));
A.actions['q-del'] = async (b, id) => { if (await QB.confirm('Delete this question?', 'This cannot be undone.', 'Delete')) { const d = QB.data(); d.questions = d.questions.filter(q => q.id !== id); QB.save(); QB.toast('Question deleted'); A.draw(); } };
document.addEventListener('change', e => { if (e.target.id === 'qsel') { A.quizId = +e.target.value; A.draw(); } });
})();
