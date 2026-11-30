-- ==========================================================
-- SkillBridge AI: Database Schema (MySQL 8.0+)
-- AI-Based Student Skill -> Internship/Job Matching Platform
-- ==========================================================

CREATE DATABASE IF NOT EXISTS `skillbridge_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `skillbridge_db`;

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS `admins` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(120) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` VARCHAR(80) DEFAULT 'Administrator',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Students Table
CREATE TABLE IF NOT EXISTS `students` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(120) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `college_name` VARCHAR(180) NOT NULL,
    `degree` VARCHAR(100) DEFAULT 'B.Tech',
    `branch` VARCHAR(100) DEFAULT 'Computer Science & Engineering',
    `year_of_study` VARCHAR(50) DEFAULT '3rd Year',
    `bio` TEXT DEFAULT NULL,
    `career_interests` VARCHAR(255) DEFAULT 'Full Stack Web Development, AI/ML',
    `resume_filename` VARCHAR(255) DEFAULT NULL,
    `resume_text` LONGTEXT DEFAULT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_student_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Master Skills Table
CREATE TABLE IF NOT EXISTS `skills` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(80) NOT NULL UNIQUE,
    `category` VARCHAR(60) DEFAULT 'Technical',
    `popularity` INT DEFAULT 1,
    INDEX `idx_skill_name` (`name`),
    INDEX `idx_skill_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Student Skills (Normalized Skills possessed by students)
CREATE TABLE IF NOT EXISTS `student_skills` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `skill_name` VARCHAR(80) NOT NULL,
    `proficiency` VARCHAR(40) DEFAULT 'Intermediate',
    `category` VARCHAR(60) DEFAULT 'Technical',
    `verified_by_resume` BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
    INDEX `idx_student_skill` (`student_id`, `skill_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Jobs & Internships Table
CREATE TABLE IF NOT EXISTS `jobs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(150) NOT NULL,
    `company` VARCHAR(150) NOT NULL,
    `company_logo` VARCHAR(255) DEFAULT NULL,
    `location` VARCHAR(100) DEFAULT 'Bengaluru, India',
    `job_type` VARCHAR(50) DEFAULT 'Internship', -- 'Internship' or 'Full-time'
    `work_mode` VARCHAR(50) DEFAULT 'Work from Home', -- 'Work from Home', 'On-site', 'Hybrid'
    `stipend_or_salary` VARCHAR(100) DEFAULT '₹25,000 / month',
    `experience_level` VARCHAR(80) DEFAULT 'Students / Freshers',
    `description` LONGTEXT NOT NULL,
    `eligibility_criteria` LONGTEXT NOT NULL,
    `required_skills` LONGTEXT NOT NULL, -- JSON array of strings: ["Python", "SQL", "React"]
    `department` VARCHAR(80) DEFAULT 'Software Engineering',
    `is_demo` BOOLEAN DEFAULT FALSE,
    `is_active` BOOLEAN DEFAULT TRUE,
    `deadline` VARCHAR(50) DEFAULT 'Rolling basis',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_job_type` (`job_type`),
    INDEX `idx_work_mode` (`location`, `work_mode`),
    INDEX `idx_company` (`company`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Student Projects Table
CREATE TABLE IF NOT EXISTS `projects` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NOT NULL,
    `technologies_used` VARCHAR(255) DEFAULT '',
    `project_url` VARCHAR(255) DEFAULT NULL,
    FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
    INDEX `idx_project_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Student Certifications Table
CREATE TABLE IF NOT EXISTS `certifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `issuing_organization` VARCHAR(150) NOT NULL,
    `issue_date` VARCHAR(50) DEFAULT '2025',
    `credential_url` VARCHAR(255) DEFAULT NULL,
    FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
    INDEX `idx_cert_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Job Applications Table
CREATE TABLE IF NOT EXISTS `applications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `job_id` INT NOT NULL,
    `status` VARCHAR(60) DEFAULT 'Applied', -- 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'
    `match_score` FLOAT DEFAULT 0.0,
    `notes` TEXT DEFAULT NULL,
    `applied_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_student_job` (`student_id`, `job_id`),
    INDEX `idx_app_student` (`student_id`),
    INDEX `idx_app_job` (`job_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Learning Resources for Skill Gap Bridging
CREATE TABLE IF NOT EXISTS `learning_resources` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `skill_name` VARCHAR(80) NOT NULL,
    `title` VARCHAR(180) NOT NULL,
    `provider` VARCHAR(100) DEFAULT 'Coursera',
    `url` VARCHAR(255) NOT NULL,
    `duration` VARCHAR(60) DEFAULT '4-6 Weeks',
    `level` VARCHAR(40) DEFAULT 'Beginner to Intermediate',
    `rating` FLOAT DEFAULT 4.7,
    `is_free` BOOLEAN DEFAULT TRUE,
    INDEX `idx_resource_skill` (`skill_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Pre-computed Recommendations Cache (Optional performance booster)
CREATE TABLE IF NOT EXISTS `recommendations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `job_id` INT NOT NULL,
    `match_score` FLOAT NOT NULL,
    `matched_skills` TEXT,
    `missing_skills` TEXT,
    `match_reasons` TEXT,
    `generated_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON DELETE CASCADE,
    INDEX `idx_rec_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- Sample Data Insertion for Testing
-- ==========================================================

-- Admin User: admin@skillbridge.ai / admin123
INSERT INTO `admins` (`id`, `full_name`, `email`, `password_hash`, `role`) VALUES
(1, 'Administrator', 'admin@skillbridge.ai', 'scrypt:32768:8:1$P8K49KzM5aXF7o8y$98539e6a9ce023907c13a0429f5d4750a9446d3e75a9a4b3d7aa385d8d06b86cba7b2c0cbfe2dfc7ea65df934f5dfad0254cb6c8b9d31d4590a3a41b2cfd6537', 'Super Administrator')
ON DUPLICATE KEY UPDATE `email`=`email`;

-- Demo Student: rahul.sharma@example.com / password123
INSERT INTO `students` (`id`, `full_name`, `email`, `password_hash`, `college_name`, `degree`, `branch`, `year_of_study`, `bio`, `career_interests`) VALUES
(1, 'Rahul Sharma', 'rahul.sharma@example.com', 'scrypt:32768:8:1$P8K49KzM5aXF7o8y$98539e6a9ce023907c13a0429f5d4750a9446d3e75a9a4b3d7aa385d8d06b86cba7b2c0cbfe2dfc7ea65df934f5dfad0254cb6c8b9d31d4590a3a41b2cfd6537', 'National Institute of Technology (NIT)', 'B.Tech', 'Computer Science & Engineering', '3rd Year', 'Passionate software developer interested in Full Stack and Machine Learning development.', 'Full Stack Web Development, Machine Learning, Cloud Systems')
ON DUPLICATE KEY UPDATE `email`=`email`;

-- Student Skills (Python, Java, HTML, CSS, SQL, React) as highlighted in prompt example!
INSERT INTO `student_skills` (`student_id`, `skill_name`, `proficiency`, `category`, `verified_by_resume`) VALUES
(1, 'Python', 'Advanced', 'Programming Language', TRUE),
(1, 'Java', 'Intermediate', 'Programming Language', TRUE),
(1, 'HTML', 'Advanced', 'Frontend', TRUE),
(1, 'CSS', 'Intermediate', 'Frontend', TRUE),
(1, 'SQL', 'Intermediate', 'Database', TRUE),
(1, 'React', 'Intermediate', 'Frontend', TRUE),
(1, 'Git', 'Intermediate', 'Tool', TRUE),
(1, 'Problem Solving', 'Advanced', 'Soft Skill', FALSE);

-- Projects for Rahul
INSERT INTO `projects` (`student_id`, `title`, `description`, `technologies_used`, `project_url`) VALUES
(1, 'Campus Event Hub', 'A full-stack web application allowing college clubs to publish events, register participants, and issue certificates.', 'React, Python, Flask, SQL', 'https://github.com/rahul/campus-event-hub'),
(1, 'Predictive Housing Price Analysis', 'A machine learning regression model built using scikit-learn and pandas to estimate housing price valuations.', 'Python, Pandas, Scikit-learn, Matplotlib', 'https://github.com/rahul/house-price-prediction');

-- Certifications for Rahul
INSERT INTO `certifications` (`student_id`, `name`, `issuing_organization`, `issue_date`, `credential_url`) VALUES
(1, 'Python for Data Science and Machine Learning', 'Coursera - DeepLearning.AI', '2025', 'https://coursera.org/verify/sample1'),
(1, 'Front-End Web Development with React', 'Meta / Coursera', '2024', 'https://coursera.org/verify/sample2');
