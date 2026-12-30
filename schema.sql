CREATE DATABASE IF NOT EXISTS campustrack
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campustrack;

-- 1. Students
CREATE TABLE students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  display_name VARCHAR(80) NULL,
  show_name_in_ranking BOOLEAN NOT NULL DEFAULT FALSE,
  course VARCHAR(60) NOT NULL,
  admission_year SMALLINT NOT NULL,
  verification_code_hash VARCHAR(255) NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Teachers (authorized accounts only; no public registration)
CREATE TABLE teachers (
  teacher_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(30) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  department VARCHAR(100) NOT NULL,
  designation VARCHAR(100) NOT NULL,
  official_email VARCHAR(150) NOT NULL UNIQUE,
  contact_phone VARCHAR(25) NULL,
  show_phone_publicly BOOLEAN NOT NULL DEFAULT FALSE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('TEACHER', 'ADMIN') NOT NULL DEFAULT 'TEACHER',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Semesters
CREATE TABLE semesters (
  semester_id INT AUTO_INCREMENT PRIMARY KEY,
  course VARCHAR(60) NOT NULL,
  admission_batch SMALLINT NOT NULL,
  semester_number TINYINT NOT NULL,
  academic_year VARCHAR(15) NOT NULL,
  UNIQUE KEY uq_course_batch_sem (course, admission_batch, semester_number)
);

-- 4. Subjects (aligned per CCSU batch syllabus; never invent official credits)
CREATE TABLE subjects (
  subject_id INT AUTO_INCREMENT PRIMARY KEY,
  semester_id INT NOT NULL,
  subject_code VARCHAR(30) NOT NULL,
  subject_name VARCHAR(150) NOT NULL,
  credits DECIMAL(4,2) NOT NULL,
  max_marks INT NOT NULL DEFAULT 100,
  UNIQUE KEY uq_sem_subject (semester_id, subject_code),
  FOREIGN KEY (semester_id) REFERENCES semesters(semester_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- 5. Academic Records
CREATE TABLE academic_records (
  record_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  marks_obtained DECIMAL(5,2) NOT NULL,
  grade_point DECIMAL(4,2) NOT NULL,
  entered_by INT NOT NULL,
  verified_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_subject (student_id, subject_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
    ON DELETE RESTRICT,
  FOREIGN KEY (entered_by) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT
);

-- 6. Attendance
CREATE TABLE attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  semester_id INT NOT NULL,
  classes_held INT NOT NULL DEFAULT 0,
  classes_attended INT NOT NULL DEFAULT 0,
  updated_by INT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_semester_att (student_id, semester_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE,
  FOREIGN KEY (semester_id) REFERENCES semesters(semester_id)
    ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT
);

-- 7. Proposed 100-Point Performance Assessments
CREATE TABLE assessments (
  assessment_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  semester_id INT NOT NULL,
  academic_score DECIMAL(4,1) NOT NULL CHECK (academic_score BETWEEN 0 AND 35),
  attendance_score DECIMAL(4,1) NOT NULL CHECK (attendance_score BETWEEN 0 AND 20),
  participation_score DECIMAL(4,1) NOT NULL CHECK (participation_score BETWEEN 0 AND 15),
  active_roles_score DECIMAL(4,1) NOT NULL CHECK (active_roles_score BETWEEN 0 AND 10),
  discipline_score DECIMAL(4,1) NOT NULL CHECK (discipline_score BETWEEN 0 AND 10),
  behaviour_score DECIMAL(4,1) NOT NULL CHECK (behaviour_score BETWEEN 0 AND 10),
  explanation TEXT NULL,
  evaluated_by INT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_semester_assess (student_id, semester_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE,
  FOREIGN KEY (semester_id) REFERENCES semesters(semester_id)
    ON DELETE RESTRICT,
  FOREIGN KEY (evaluated_by) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT
);

-- 8. Achievements & Participation
CREATE TABLE achievements (
  achievement_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  category ENUM('Participation', 'Active Role', 'Award', 'Attendance', 'Other') NOT NULL DEFAULT 'Participation',
  achieved_date DATE NOT NULL,
  notes TEXT NULL,
  added_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE,
  FOREIGN KEY (added_by) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT
);

-- 9. Student Correction Requests
CREATE TABLE correction_requests (
  request_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  category ENUM('Marks / Result', 'Attendance', 'Assessment Score', 'Profile Details') NOT NULL,
  description TEXT NOT NULL,
  status ENUM('OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED') NOT NULL DEFAULT 'OPEN',
  reviewed_by INT NULL,
  resolution_note TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES teachers(teacher_id)
    ON DELETE SET NULL
);

-- 10. Teacher-Managed Notices
CREATE TABLE notices (
  notice_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  category VARCHAR(40) NOT NULL DEFAULT 'Academic',
  posted_by INT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (posted_by) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT
);

-- 11. Admit Cards (OCR Extraction Queue)
CREATE TABLE admit_cards (
  admit_card_id INT AUTO_INCREMENT PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  file_hash CHAR(64) NOT NULL UNIQUE,
  extracted_text LONGTEXT NULL,
  detected_roll VARCHAR(30) NULL,
  detected_name VARCHAR(120) NULL,
  matched_student_id INT NULL,
  duplicate_flag BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('PENDING_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING_REVIEW',
  uploaded_by INT NOT NULL,
  verified_by INT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP NULL,
  FOREIGN KEY (matched_student_id) REFERENCES students(student_id)
    ON DELETE SET NULL,
  FOREIGN KEY (uploaded_by) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT,
  FOREIGN KEY (verified_by) REFERENCES teachers(teacher_id)
    ON DELETE SET NULL
);

-- 12. Audit Logs (Update History)
CREATE TABLE audit_logs (
  log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  teacher_id INT NOT NULL,
  action_type VARCHAR(50) NOT NULL,
  target_table VARCHAR(50) NOT NULL,
  target_id INT NULL,
  summary VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES teachers(teacher_id)
    ON DELETE RESTRICT
);
