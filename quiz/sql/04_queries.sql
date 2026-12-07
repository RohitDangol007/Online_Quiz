-- QuizBlitz queries used by the website (run after 01-03)
USE quizblitz;

-- ------------------------------------------- 4. QUERIES USED BY THE WEBSITE
-- (:name = parameter. Always use prepared statements, never string concatenation.)

-- Register / login (compare the password hash in your backend)
-- INSERT INTO users (name,email,password_hash) VALUES (:name,:email,:hash);
-- SELECT id,name,role,password_hash FROM users WHERE email = :email;

-- Quiz list with category, question count and the student's best score
-- SELECT q.id, q.title, q.description, q.time_limit_min, c.name AS category, c.icon,
--        (SELECT COUNT(*) FROM questions x WHERE x.quiz_id = q.id) AS question_count,
--        (SELECT MAX(score) FROM attempts a WHERE a.quiz_id = q.id AND a.user_id = :user_id) AS my_best
-- FROM quizzes q JOIN categories c ON c.id = q.category_id
-- WHERE q.is_published = 1 ORDER BY c.name, q.title;

-- Questions for one quiz (the is_correct column is NOT sent to the browser)
-- SELECT q.id AS question_id, q.text, o.id AS option_id, o.text AS option_text
-- FROM questions q JOIN options o ON o.question_id = q.id
-- WHERE q.quiz_id = :quiz_id ORDER BY q.position, o.id;

-- Save an attempt: run all of this inside one transaction
-- START TRANSACTION;
--   INSERT INTO attempts (user_id,quiz_id,score,total,time_taken_s) VALUES (:user_id,:quiz_id,0,0,:seconds);
--   SET @aid = LAST_INSERT_ID();
--   -- for every answered question:
--   INSERT INTO attempt_answers (attempt_id,question_id,option_id,is_correct)
--     SELECT @aid, :question_id, :option_id, o.is_correct FROM options o
--     WHERE o.id = :option_id AND o.question_id = :question_id;
--   UPDATE attempts SET
--     score = (SELECT COALESCE(SUM(is_correct),0) FROM attempt_answers WHERE attempt_id = @aid),
--     total = (SELECT COUNT(*) FROM questions WHERE quiz_id = :quiz_id)
--   WHERE id = @aid;
-- COMMIT;

-- Result review: what the student picked versus the right answer
-- SELECT q.text, so.text AS your_answer, co.text AS correct_answer, aa.is_correct
-- FROM attempt_answers aa
-- JOIN questions q       ON q.id  = aa.question_id
-- LEFT JOIN options so   ON so.id = aa.option_id
-- JOIN options co        ON co.question_id = q.id AND co.is_correct = 1
-- WHERE aa.attempt_id = :attempt_id;

-- Leaderboard (top 10, or filter v_best_scores by quiz_id for a per-quiz board)
SELECT rank_no, name, points, quizzes_taken FROM v_leaderboard ORDER BY rank_no, name LIMIT 10;

-- My history
-- SELECT a.id, q.title, a.score, a.total, ROUND(100*a.score/a.total) AS pct, a.time_taken_s, a.created_at
-- FROM attempts a JOIN quizzes q ON q.id = a.quiz_id
-- WHERE a.user_id = :user_id ORDER BY a.created_at DESC;

-- Admin dashboard counters
SELECT (SELECT COUNT(*) FROM users WHERE role='student') AS students,
       (SELECT COUNT(*) FROM quizzes)   AS quizzes,
       (SELECT COUNT(*) FROM questions) AS questions,
       (SELECT COUNT(*) FROM attempts)  AS attempts;

-- Admin: average score per quiz
SELECT q.title, COUNT(a.id) AS attempts, ROUND(AVG(100*a.score/a.total),1) AS avg_pct
FROM quizzes q LEFT JOIN attempts a ON a.quiz_id = q.id GROUP BY q.id, q.title;

-- Admin: hardest questions (lowest % correct)
SELECT q.text, ROUND(100*AVG(aa.is_correct),1) AS pct_correct, COUNT(*) AS times_answered
FROM attempt_answers aa JOIN questions q ON q.id = aa.question_id
GROUP BY q.id, q.text HAVING COUNT(*) >= 5 ORDER BY pct_correct LIMIT 10;

-- Admin CRUD
-- INSERT INTO categories (name,icon,slug) VALUES (:name,:icon,:slug);
-- INSERT INTO quizzes (category_id,title,description,time_limit_min) VALUES (:cat,:title,:desc,:minutes);
-- UPDATE quizzes SET category_id=:cat, title=:title, description=:desc, time_limit_min=:minutes WHERE id=:id;
-- DELETE FROM quizzes WHERE id = :id;            -- questions, options and attempts cascade
-- INSERT INTO questions (quiz_id,text,position) VALUES (:quiz,:text,:pos);
-- INSERT INTO options (question_id,text,is_correct) VALUES (LAST_INSERT_ID(),:o1,1),(LAST_INSERT_ID(),:o2,0),(LAST_INSERT_ID(),:o3,0),(LAST_INSERT_ID(),:o4,0);
-- DELETE FROM questions WHERE id = :id;
