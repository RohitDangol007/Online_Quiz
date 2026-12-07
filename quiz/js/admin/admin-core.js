/* admin-core.js: tab router for the dashboard. Each panel file (overview, quizzes, questions, categories, students)
   registers itself with QB.admin.panels[name] = () => html and QB.admin.actions[name] = fn. */
(() => {
'use strict';
const QB = window.QB;
QB.admin = {
  tabs: [['overview', 'Overview'], ['quizzes', 'Quizzes'], ['questions', 'Questions'], ['categories', 'Categories'], ['students', 'Students']],
  tab: 'overview', quizId: 0, panels: {}, actions: {},
  draw() {
    const a = QB.admin, t = a.panels[a.tab] ? a.tab : 'overview'; a.tab = t;
    QB.$('#tabs').innerHTML = a.tabs.map(x => `<button class="pill" role="tab" data-tab="${x[0]}" aria-pressed="${x[0] === t}">${x[1]}</button>`).join('');
    QB.$('#panel').innerHTML = a.panels[t]();
  },
  field: (id, label, value = '', extra = '') => `<label class="f" for="${id}">${label}</label><input id="${id}" name="${id}" type="text" value="${QB.esc(value)}" ${extra}>`,
};
})();
