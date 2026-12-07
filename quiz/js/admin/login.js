/* admin/login.js: admin login page */
QB.start(() => {
  if (!QB.guestOnly()) return;
  QB.authForm(QB.$('#adminForm'), async (v, bad) => {
    const u = await QB.login(v.email, v.password, 'admin'); if (!u) return bad('Incorrect email or password.');
    QB.go('admin/dashboard.html');
  });
});
