/* student/register.js: student sign-up page. SQL: INSERT INTO users */
QB.start(() => {
  if (!QB.guestOnly()) return;
  QB.authForm(QB.$('#registerForm'), async (v, bad) => {
    const u = await QB.register(v.name, v.email, v.password); if (!u) return bad('That email is already registered.');
    QB.go('student/quizzes.html');
  }, { needName: true });
});
