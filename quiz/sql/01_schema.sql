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

