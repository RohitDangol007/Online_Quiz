-- =====================================================================
-- QuizBlitz database  |  MySQL 8 / MariaDB 10.5+  |  utf8mb4
-- Run:  mysql -u root -p < quizblitz.sql
-- Sections: 1 schema, 2 seed data, 3 views, 4 queries the website uses
-- =====================================================================
DROP DATABASE IF EXISTS quizblitz;
CREATE DATABASE quizblitz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quizblitz;

-- ---------------------------------------------------------------- 1. SCHEMA
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,           -- store a bcrypt/argon2 hash from your backend
  role          ENUM('student','admin') NOT NULL DEFAULT 'student',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(60) NOT NULL UNIQUE,
  icon  VARCHAR(8)  NOT NULL DEFAULT '📘',
  slug  VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE quizzes (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id    INT UNSIGNED NOT NULL,
  title          VARCHAR(120) NOT NULL,
  description    VARCHAR(255) NOT NULL DEFAULT '',
  time_limit_min SMALLINT UNSIGNED NOT NULL DEFAULT 5,
  is_published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_quiz_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_quiz_cat (category_id)
) ENGINE=InnoDB;

CREATE TABLE questions (
  id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quiz_id  INT UNSIGNED NOT NULL,
  text     VARCHAR(500) NOT NULL,
  position SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_q_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
  INDEX idx_q_quiz (quiz_id, position)
) ENGINE=InnoDB;

CREATE TABLE options (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  question_id INT UNSIGNED NOT NULL,
  text        VARCHAR(255) NOT NULL,
  is_correct  TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_o_q FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  INDEX idx_o_q (question_id)
) ENGINE=InnoDB;

CREATE TABLE attempts (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  quiz_id      INT UNSIGNED NOT NULL,
  score        SMALLINT UNSIGNED NOT NULL,
  total        SMALLINT UNSIGNED NOT NULL,
  time_taken_s INT UNSIGNED NOT NULL DEFAULT 0,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_a_user FOREIGN KEY (user_id) REFERENCES users(id)   ON DELETE CASCADE,
  CONSTRAINT fk_a_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
  INDEX idx_a_user (user_id, quiz_id),
  INDEX idx_a_quiz (quiz_id, score)
) ENGINE=InnoDB;

CREATE TABLE attempt_answers (
  attempt_id  INT UNSIGNED NOT NULL,
  question_id INT UNSIGNED NOT NULL,
  option_id   INT UNSIGNED NULL,                  -- NULL = left unanswered
  is_correct  TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (attempt_id, question_id),
  CONSTRAINT fk_aa_att FOREIGN KEY (attempt_id)  REFERENCES attempts(id)  ON DELETE CASCADE,
  CONSTRAINT fk_aa_q   FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  CONSTRAINT fk_aa_o   FOREIGN KEY (option_id)   REFERENCES options(id)   ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------- 2. SEED DATA
-- Demo passwords only (admin123 / student123). SHA2 is used so this file runs on its own;
-- a real backend should hash with bcrypt or argon2 instead.

INSERT INTO users (id,name,email,password_hash,role) VALUES
  (1,'Administrator','admin@quiz.app',SHA2('admin123',256),'admin'),
  (2,'Saugat','saugat@quiz.app',SHA2('student123',256),'student'),
  (3,'Rohit','rohit@quiz.app',SHA2('student123',256),'student'),
  (4,'Kritesh','kritesh@quiz.app',SHA2('student123',256),'student'),
  (5,'Manmit','manmit@quiz.app',SHA2('student123',256),'student'),
  (6,'Demo Student','student@quiz.app',SHA2('student123',256),'student');

INSERT INTO categories (id,name,icon,slug) VALUES
  (1,'Computer Science','💻','computer-science'),
  (2,'General Knowledge','🌍','general-knowledge'),
  (3,'Mathematics','➗','mathematics');

INSERT INTO quizzes (id,category_id,title,description,time_limit_min) VALUES
  (1,1,'Computer Basics','Hardware, software and everyday computer terms.',2),
  (2,2,'Quick Fire GK','Geography, science and culture in ten quick questions.',2),
  (3,3,'Maths Warm-up','Ten quick questions to warm up your numbers.',2);

INSERT INTO questions (id,quiz_id,text,position) VALUES
  (1,1,'Which language structures web pages?',1),
  (2,1,'RAM stands for…',2),
  (3,1,'Which is NOT an operating system?',3),
  (4,1,'What does CPU stand for?',4),
  (5,1,'What is the brain of a computer?',5),
  (6,1,'Which device is used to type text into a computer?',6),
  (7,1,'Which of the following is a storage device?',7),
  (8,1,'Which of the following is an operating system?',8),
  (9,1,'Which device is used to print documents?',9),
  (10,1,'What is the full form of USB?',10),
  (11,2,'What is the capital of Australia?',1),
  (12,2,'Which is the largest planet in our solar system?',2),
  (13,2,'What is the chemical symbol for gold?',3),
  (14,2,'Who wrote “Romeo and Juliet”?',4),
  (15,2,'Which is the largest ocean on Earth?',5),
  (16,2,'Mount Everest lies on the border of Nepal and which country?',6),
  (17,2,'How many continents are there?',7),
  (18,2,'Which is the fastest land animal?',8),
  (19,2,'What is the currency of Japan?',9),
  (20,2,'Which gas do plants absorb from the air for photosynthesis?',10),
  (21,3,'What is 15 + 27?',1),
  (22,3,'What is 12 × 8?',2),
  (23,3,'What is 144 ÷ 12?',3),
  (24,3,'What is the square root of 81?',4),
  (25,3,'What is 25% of 200?',5),
  (26,3,'What is the value of 2⁵?',6),
  (27,3,'What is the sum of the angles in a triangle?',7),
  (28,3,'What is 7 × 7 − 9?',8),
  (29,3,'Which is the smallest prime number?',9),
  (30,3,'What is the area of a rectangle 8 cm long and 5 cm wide?',10);

INSERT INTO options (id,question_id,text,is_correct) VALUES
  (1,1,'HTML',1),
  (2,1,'Python',0),
  (3,1,'SQL',0),
  (4,1,'C',0),
  (5,2,'Read Access Memory',0),
  (6,2,'Random Access Memory',1),
  (7,2,'Run All Modules',0),
  (8,2,'Rapid Array Memory',0),
  (9,3,'Linux',0),
  (10,3,'Android',0),
  (11,3,'Oracle DB',1),
  (12,3,'Windows',0),
  (13,4,'Central Processing Unit',1),
  (14,4,'Computer Personal Unit',0),
  (15,4,'Core Program Utility',0),
  (16,4,'Central Program Upload',0),
  (17,5,'Monitor',0),
  (18,5,'CPU',1),
  (19,5,'Keyboard',0),
  (20,5,'Mouse',0),
  (21,6,'Monitor',0),
  (22,6,'Printer',0),
  (23,6,'Keyboard',1),
  (24,6,'Speaker',0),
  (25,7,'Monitor',0),
  (26,7,'Keyboard',0),
  (27,7,'Hard Disk',1),
  (28,7,'Speaker',0),
  (29,8,'Google Chrome',0),
  (30,8,'Microsoft Word',0),
  (31,8,'Windows',1),
  (32,8,'Photoshop',0),
  (33,9,'Scanner',0),
  (34,9,'Mouse',0),
  (35,9,'Printer',1),
  (36,9,'Monitor',0),
  (37,10,'Universal System Bus',0),
  (38,10,'United Serial Board',0),
  (39,10,'Universal Software Bus',0),
  (40,10,'Universal Serial Bus',1),
  (41,11,'Sydney',0),
  (42,11,'Melbourne',0),
  (43,11,'Canberra',1),
  (44,11,'Perth',0),
  (45,12,'Jupiter',1),
  (46,12,'Earth',0),
  (47,12,'Mars',0),
  (48,12,'Saturn',0),
  (49,13,'Ag',0),
  (50,13,'Au',1),
  (51,13,'Gd',0),
  (52,13,'Go',0),
  (53,14,'Jane Austen',0),
  (54,14,'Mark Twain',0),
  (55,14,'Charles Dickens',0),
  (56,14,'William Shakespeare',1),
  (57,15,'Pacific Ocean',1),
  (58,15,'Atlantic Ocean',0),
  (59,15,'Indian Ocean',0),
  (60,15,'Arctic Ocean',0),
  (61,16,'India',0),
  (62,16,'China',1),
  (63,16,'Bhutan',0),
  (64,16,'Pakistan',0),
  (65,17,'5',0),
  (66,17,'6',0),
  (67,17,'7',1),
  (68,17,'8',0),
  (69,18,'Lion',0),
  (70,18,'Horse',0),
  (71,18,'Leopard',0),
  (72,18,'Cheetah',1),
  (73,19,'Yen',1),
  (74,19,'Yuan',0),
  (75,19,'Won',0),
  (76,19,'Ringgit',0),
  (77,20,'Oxygen',0),
  (78,20,'Carbon dioxide',1),
  (79,20,'Nitrogen',0),
  (80,20,'Hydrogen',0),
  (81,21,'32',0),
  (82,21,'42',1),
  (83,21,'41',0),
  (84,21,'43',0),
  (85,22,'86',0),
  (86,22,'88',0),
  (87,22,'108',0),
  (88,22,'96',1),
  (89,23,'14',0),
  (90,23,'11',0),
  (91,23,'12',1),
  (92,23,'13',0),
  (93,24,'9',1),
  (94,24,'7',0),
  (95,24,'8',0),
  (96,24,'10',0),
  (97,25,'25',0),
  (98,25,'50',1),
  (99,25,'75',0),
  (100,25,'100',0),
  (101,26,'10',0),
  (102,26,'16',0),
  (103,26,'25',0),
  (104,26,'32',1),
  (105,27,'90°',0),
  (106,27,'270°',0),
  (107,27,'180°',1),
  (108,27,'360°',0),
  (109,28,'40',1),
  (110,28,'42',0),
  (111,28,'49',0),
  (112,28,'58',0),
  (113,29,'0',0),
  (114,29,'1',0),
  (115,29,'2',1),
  (116,29,'3',0),
  (117,30,'13 cm²',0),
  (118,30,'40 cm²',1),
  (119,30,'26 cm²',0),
  (120,30,'80 cm²',0);

INSERT INTO attempts (id,user_id,quiz_id,score,total,time_taken_s,created_at) VALUES
  (1,2,1,7,10,72,'2026-09-28 10:00:00'),
  (2,2,2,5,10,80,'2026-09-29 10:00:00'),
  (3,3,2,6,10,66,'2026-09-29 10:00:00'),
  (4,3,3,5,10,95,'2026-09-30 10:00:00'),
  (5,4,1,4,10,100,'2026-09-30 10:00:00'),
  (6,4,3,5,10,88,'2026-10-01 10:00:00'),
  (7,5,2,8,10,54,'2026-10-01 10:00:00'),
  (8,6,1,7,10,72,'2026-09-28 10:00:00'),
  (9,6,2,9,10,54,'2026-09-29 10:00:00'),
  (10,6,3,6,10,100,'2026-09-30 10:00:00');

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
