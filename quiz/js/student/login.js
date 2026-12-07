/* student/login.js: student login page */
QB.start(() => {
  if (!QB.guestOnly()) return;
  QB.authForm(QB.$('#loginForm'), async (v, bad) => {
    const u = await QB.login(v.email, v.password, 'student'); if (!u) return bad('Incorrect email or password.');
    QB.go(QB.safeNext(new URLSearchParams(location.search).get('next')) || 'student/quizzes.html');
  });
});
