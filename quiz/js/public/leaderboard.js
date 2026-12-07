/* leaderboard.js: ranking page (leaderboard.html). SQL: v_leaderboard */
QB.start(() => {
  const { esc, $ } = QB, d = QB.data(), me = QB.me(), med = ['🥇', '🥈', '🥉'];
  const sel = $('#lbq'); sel.insertAdjacentHTML('beforeend', d.quizzes.map(z => `<option value="${z.id}">${esc(z.title)}</option>`).join(''));
  const draw = () => {
    const rows = QB.leaderboard(+sel.value);
    $('#board').innerHTML = rows.length ? `<table><thead><tr><th>Rank</th><th>Student</th><th>Points</th><th>Quizzes</th></tr></thead><tbody>${rows.map(r => { const mine = me && me.id === r.id;
      return `<tr ${mine ? 'style="background:var(--primary-soft)"' : ''}><td data-label="Rank"><span class="medal">${med[r.rank - 1] || r.rank}</span></td><td data-label="Student">${esc(r.name)}${mine ? ' <span class="tag">You</span>' : ''}</td><td data-label="Points"><b>${r.points}</b></td><td data-label="Quizzes">${r.taken}</td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">No attempts yet. Be the first!</p>';
  };
  sel.value = new URLSearchParams(location.search).get('quiz') || '0'; if (sel.value === '') sel.value = '0';
  sel.onchange = draw; draw();
});
