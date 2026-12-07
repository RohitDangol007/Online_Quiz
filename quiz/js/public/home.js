/* home.js: landing page (index.html) */
QB.start(() => {
  const d = QB.data(), u = QB.me();
  QB.$('#nQuizzes').textContent = d.quizzes.length; QB.$('#nQuestions').textContent = d.questions.length;
  QB.$('#nStudents').textContent = d.users.filter(x => x.role === 'student').length;
  QB.$('#cta').innerHTML = !u ? '<a class="btn" href="student/register.html">Student sign up</a><a class="btn o" href="student/login.html">Student login</a><a class="btn o" href="admin/login.html">Admin login</a>'
    : u.role === 'admin' ? '<a class="btn" href="admin/dashboard.html">Open dashboard</a>' : '<a class="btn" href="student/quizzes.html">Browse quizzes</a>';
});
