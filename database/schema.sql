CREATE DATABASE IF NOT EXISTS ayushi_db;
USE ayushi_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS ai_insights;
DROP TABLE IF EXISTS treatment_outcomes;
DROP TABLE IF EXISTS visits;
DROP TABLE IF EXISTS treatment_plan_medicines;
DROP TABLE IF EXISTS medicines;
DROP TABLE IF EXISTS treatment_plans;
DROP TABLE IF EXISTS patient_diagnoses;
DROP TABLE IF EXISTS diseases;
DROP TABLE IF EXISTS prakriti_profiles;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS otp_codes;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS outcome_categories;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE roles (
  role_id INT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(30) NOT NULL UNIQUE,
  description VARCHAR(200)
);

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

CREATE TABLE otp_codes (
  otp_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  otp_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_otp_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE patients (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  registered_by INT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  gender ENUM('Female', 'Male', 'Other') NOT NULL,
  date_of_birth DATE NOT NULL,
  phone VARCHAR(20),
  city VARCHAR(80),
  occupation VARCHAR(100),
  first_visit_date DATE NOT NULL,
  deleted_at DATETIME,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_patients_user FOREIGN KEY (registered_by) REFERENCES users(user_id)
);

CREATE TABLE prakriti_profiles (
  prakriti_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL UNIQUE,
  vata_score TINYINT NOT NULL CHECK (vata_score BETWEEN 0 AND 100),
  pitta_score TINYINT NOT NULL CHECK (pitta_score BETWEEN 0 AND 100),
  kapha_score TINYINT NOT NULL CHECK (kapha_score BETWEEN 0 AND 100),
  dominant_dosha ENUM('Vata', 'Pitta', 'Kapha', 'Vata-Pitta', 'Pitta-Kapha', 'Vata-Kapha', 'Tridosha') NOT NULL,
  notes TEXT,
  CONSTRAINT fk_prakriti_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);

CREATE TABLE diseases (
  disease_id INT AUTO_INCREMENT PRIMARY KEY,
  disease_name VARCHAR(120) NOT NULL UNIQUE,
  ayurvedic_category VARCHAR(120) NOT NULL,
  description TEXT
);

CREATE TABLE patient_diagnoses (
  diagnosis_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  disease_id INT NOT NULL,
  diagnosed_by INT NOT NULL,
  severity ENUM('Mild', 'Moderate', 'Severe') NOT NULL,
  diagnosis_date DATE NOT NULL,
  symptoms TEXT NOT NULL,
  UNIQUE KEY uq_patient_disease_date (patient_id, disease_id, diagnosis_date),
  CONSTRAINT fk_diag_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
  CONSTRAINT fk_diag_disease FOREIGN KEY (disease_id) REFERENCES diseases(disease_id),
  CONSTRAINT fk_diag_user FOREIGN KEY (diagnosed_by) REFERENCES users(user_id)
);

CREATE TABLE treatment_plans (
  plan_id INT AUTO_INCREMENT PRIMARY KEY,
  diagnosis_id INT NOT NULL,
  doctor_id INT NOT NULL,
  plan_name VARCHAR(140) NOT NULL,
  start_date DATE NOT NULL,
  expected_end_date DATE NOT NULL,
  diet_advice TEXT,
  lifestyle_advice TEXT,
  status ENUM('Draft', 'Active', 'Completed', 'Paused') NOT NULL DEFAULT 'Active',
  CONSTRAINT fk_plan_diagnosis FOREIGN KEY (diagnosis_id) REFERENCES patient_diagnoses(diagnosis_id) ON DELETE CASCADE,
  CONSTRAINT fk_plan_doctor FOREIGN KEY (doctor_id) REFERENCES users(user_id)
);

CREATE TABLE medicines (
  medicine_id INT AUTO_INCREMENT PRIMARY KEY,
  medicine_name VARCHAR(140) NOT NULL UNIQUE,
  medicine_type ENUM('Churna', 'Kashayam', 'Tablet', 'Taila', 'Ghrita', 'Asava', 'Other') NOT NULL,
  primary_use VARCHAR(180) NOT NULL
);

CREATE TABLE treatment_plan_medicines (
  plan_medicine_id INT AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NOT NULL,
  medicine_id INT NOT NULL,
  dosage VARCHAR(80) NOT NULL,
  frequency VARCHAR(80) NOT NULL,
  duration_days INT NOT NULL CHECK (duration_days > 0),
  instructions VARCHAR(200),
  UNIQUE KEY uq_plan_medicine (plan_id, medicine_id),
  CONSTRAINT fk_tpm_plan FOREIGN KEY (plan_id) REFERENCES treatment_plans(plan_id) ON DELETE CASCADE,
  CONSTRAINT fk_tpm_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(medicine_id)
);

CREATE TABLE visits (
  visit_id INT AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NOT NULL,
  visit_date DATE NOT NULL,
  weight_kg DECIMAL(5,2),
  symptom_score TINYINT NOT NULL CHECK (symptom_score BETWEEN 0 AND 10),
  adherence_score TINYINT NOT NULL CHECK (adherence_score BETWEEN 0 AND 10),
  doctor_notes TEXT,
  next_follow_up DATE,
  CONSTRAINT fk_visit_plan FOREIGN KEY (plan_id) REFERENCES treatment_plans(plan_id) ON DELETE CASCADE
);

CREATE TABLE outcome_categories (
  outcome_category_id INT AUTO_INCREMENT PRIMARY KEY,
  category_name ENUM('Cured', 'Ongoing', 'Left Treatment') NOT NULL UNIQUE,
  description VARCHAR(200) NOT NULL
);

CREATE TABLE treatment_outcomes (
  outcome_id INT AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NOT NULL UNIQUE,
  outcome_category_id INT NOT NULL,
  outcome_date DATE,
  improvement_percent TINYINT CHECK (improvement_percent BETWEEN 0 AND 100),
  reason_left TEXT,
  summary TEXT,
  CONSTRAINT fk_outcome_plan FOREIGN KEY (plan_id) REFERENCES treatment_plans(plan_id) ON DELETE CASCADE,
  CONSTRAINT fk_outcome_category FOREIGN KEY (outcome_category_id) REFERENCES outcome_categories(outcome_category_id)
);

CREATE TABLE ai_insights (
  insight_id INT AUTO_INCREMENT PRIMARY KEY,
  generated_by INT NOT NULL,
  insight_scope ENUM('Dashboard', 'Patient', 'Disease') NOT NULL,
  scope_reference_id INT,
  prompt TEXT NOT NULL,
  insight_text TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ai_user FOREIGN KEY (generated_by) REFERENCES users(user_id)
);

CREATE TABLE audit_logs (
  audit_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_name VARCHAR(80) NOT NULL,
  entity_id INT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE INDEX idx_patients_name ON patients(full_name);
CREATE INDEX idx_visits_date ON visits(visit_date);
CREATE INDEX idx_plans_status ON treatment_plans(status);
CREATE INDEX idx_outcomes_category ON treatment_outcomes(outcome_category_id);
