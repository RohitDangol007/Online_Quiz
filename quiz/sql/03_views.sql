-- QuizBlitz views
USE quizblitz;

-- ------------------------------------------------------------------ 3. VIEWS
-- Leaderboard: each student's best score per quiz, summed into points.
CREATE VIEW v_best_scores AS
SELECT user_id, quiz_id, MAX(score) AS best_score, COUNT(*) AS attempts
FROM attempts GROUP BY user_id, quiz_id;

CREATE VIEW v_leaderboard AS
SELECT u.id AS user_id, u.name,
       SUM(b.best_score)  AS points,
       COUNT(b.quiz_id)   AS quizzes_taken,
       RANK() OVER (ORDER BY SUM(b.best_score) DESC) AS rank_no
FROM v_best_scores b JOIN users u ON u.id = b.user_id
WHERE u.role = 'student'
GROUP BY u.id, u.name;

