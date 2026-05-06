USE ayushi_db;

INSERT INTO roles (role_name, description) VALUES
('Admin', 'Can manage doctors, master data, patients, and analytics'),
('Doctor', 'Can manage patient diagnoses, treatment plans, visits, and outcomes');

INSERT INTO users (role_id, full_name, email, phone, password_hash) VALUES
(1, 'Ayushi Admin', 'admin@ayushi.test', '9000000001', '$2a$10$b5Haq4SnGhQZRc2y6V3Q.OZvN3RzkB4W0Gqzhc8JcKaPKOHOb9X5a'),
(2, 'Dr. Meera Sharma', 'meera@ayushi.test', '9000000002', '$2a$10$b5Haq4SnGhQZRc2y6V3Q.OZvN3RzkB4W0Gqzhc8JcKaPKOHOb9X5a'),
(2, 'Dr. Arjun Rao', 'arjun@ayushi.test', '9000000003', '$2a$10$b5Haq4SnGhQZRc2y6V3Q.OZvN3RzkB4W0Gqzhc8JcKaPKOHOb9X5a');

INSERT INTO outcome_categories (category_name, description) VALUES
('Cured', 'Treatment completed with strong clinical improvement'),
('Ongoing', 'Patient is still under active follow-up'),
('Left Treatment', 'Patient discontinued before clinical conclusion');

INSERT INTO diseases (disease_name, ayurvedic_category, description) VALUES
('Amlapitta', 'Annavaha Srotas', 'Acidity and digestive discomfort linked with aggravated pitta'),
('Sandhivata', 'Vata Vyadhi', 'Joint pain and stiffness associated with vata imbalance'),
('Prameha', 'Mutravaha Srotas', 'Metabolic disorder requiring long-term follow-up'),
('Nidranasha', 'Manovaha Srotas', 'Insomnia and disturbed sleep patterns'),
('Vicharchika', 'Twak Vikara', 'Skin inflammation, itching, and recurrent rash patterns'),
('Kasa', 'Pranavaha Srotas', 'Cough and respiratory irritation requiring follow-up'),
('Artava Dushti', 'Stree Roga', 'Menstrual health disorders and cycle irregularity'),
('Bala Agnimandya', 'Bal Roga', 'Pediatric low appetite and weak digestive fire');

INSERT INTO medicines (medicine_name, medicine_type, primary_use) VALUES
('Avipattikar Churna', 'Churna', 'Pitta pacification and acidity support'),
('Dashmool Kashayam', 'Kashayam', 'Vata pain and inflammation support'),
('Triphala Churna', 'Churna', 'Digestive regulation and bowel support'),
('Ashwagandha Tablet', 'Tablet', 'Stress, sleep, and strength support'),
('Mahanarayana Taila', 'Taila', 'External application for joint stiffness');

INSERT INTO patients (registered_by, full_name, gender, date_of_birth, phone, city, occupation, first_visit_date) VALUES
(2, 'Kavita Nair', 'Female', '1988-04-12', '9888800001', 'Mysuru', 'Teacher', '2025-11-02'),
(2, 'Rohan Kulkarni', 'Male', '1976-09-21', '9888800002', 'Bengaluru', 'Bank Manager', '2025-12-10'),
(3, 'Farah Khan', 'Female', '1995-02-03', '9888800003', 'Pune', 'Designer', '2026-01-06'),
(3, 'Manish Iyer', 'Male', '1969-07-18', '9888800004', 'Chennai', 'Consultant', '2026-01-19');

INSERT INTO prakriti_profiles (patient_id, vata_score, pitta_score, kapha_score, dominant_dosha, notes) VALUES
(1, 24, 58, 18, 'Pitta', 'Heat intolerance and irregular meal pattern observed.'),
(2, 61, 20, 19, 'Vata', 'Dryness, stiffness, and variable pain intensity.'),
(3, 38, 34, 28, 'Vata-Pitta', 'Stress-linked symptoms, sleep disruption.'),
(4, 28, 22, 50, 'Kapha', 'Sedentary lifestyle with slow digestion.');

INSERT INTO patient_diagnoses (patient_id, disease_id, diagnosed_by, severity, diagnosis_date, symptoms) VALUES
(1, 1, 2, 'Moderate', '2025-11-02', 'Burning sensation, sour belching, bloating after spicy meals.'),
(2, 2, 2, 'Severe', '2025-12-10', 'Knee stiffness, morning pain, difficulty climbing stairs.'),
(3, 4, 3, 'Moderate', '2026-01-06', 'Delayed sleep onset, fatigue, anxiety before bedtime.'),
(4, 3, 3, 'Mild', '2026-01-19', 'Frequent urination, fatigue, mild weight gain.');

INSERT INTO treatment_plans (diagnosis_id, doctor_id, plan_name, start_date, expected_end_date, diet_advice, lifestyle_advice, status) VALUES
(1, 2, 'Pitta Shamana Digestive Protocol', '2025-11-02', '2026-01-30', 'Avoid fried, sour, and very spicy food. Add cooling foods and regular meals.', 'Early dinner, breathing practice, and meal diary.', 'Completed'),
(2, 2, 'Vata Joint Mobility Plan', '2025-12-10', '2026-03-10', 'Warm cooked meals, sesame-based preparations, avoid cold salads.', 'Daily abhyanga and gentle knee mobility work.', 'Active'),
(3, 3, 'Sleep Restoration Plan', '2026-01-06', '2026-03-06', 'Warm milk with nutmeg, avoid caffeine after noon.', 'Fixed bedtime, screen cut-off, evening oil foot massage.', 'Paused'),
(4, 3, 'Metabolic Balance Follow-up', '2026-01-19', '2026-04-19', 'Low refined sugar, barley and millet-based meals.', 'Walk after meals and weekly weight tracking.', 'Active');

INSERT INTO treatment_plan_medicines (plan_id, medicine_id, dosage, frequency, duration_days, instructions) VALUES
(1, 1, '3g', 'Twice daily', 45, 'After meals with lukewarm water'),
(1, 3, '2g', 'At bedtime', 30, 'With warm water'),
(2, 2, '20ml', 'Twice daily', 60, 'Before food with equal warm water'),
(2, 5, 'External', 'Once daily', 60, 'Warm oil application before bath'),
(3, 4, '1 tablet', 'At bedtime', 45, 'After dinner'),
(4, 3, '3g', 'At bedtime', 60, 'With warm water');

INSERT INTO visits (plan_id, visit_date, weight_kg, symptom_score, adherence_score, doctor_notes, next_follow_up) VALUES
(1, '2025-11-02', 64.5, 8, 6, 'Baseline acidity frequent after lunch.', '2025-11-16'),
(1, '2025-11-16', 64.0, 5, 8, 'Burning reduced, bloating persists.', '2025-12-02'),
(1, '2026-01-20', 63.8, 1, 9, 'Symptoms nearly resolved with diet adherence.', NULL),
(2, '2025-12-10', 78.2, 9, 5, 'High pain and stiffness baseline.', '2025-12-24'),
(2, '2026-01-09', 77.5, 6, 7, 'Improved walking tolerance.', '2026-02-07'),
(3, '2026-01-06', 58.1, 7, 4, 'Sleep onset over 90 minutes.', '2026-01-20'),
(3, '2026-01-20', 58.2, 6, 3, 'Missed follow-up and inconsistent medicine.', '2026-02-03'),
(4, '2026-01-19', 84.0, 5, 6, 'Motivated for diet changes.', '2026-02-16');

INSERT INTO treatment_outcomes (plan_id, outcome_category_id, outcome_date, improvement_percent, reason_left, summary) VALUES
(1, 1, '2026-01-20', 92, NULL, 'Amlapitta symptoms controlled with strong diet adherence.'),
(2, 2, NULL, 42, NULL, 'Mobility improved but still needs follow-up.'),
(3, 3, '2026-02-01', 18, 'Patient stopped attending visits due to relocation and inconsistent routine.', 'Clinical conclusion incomplete because treatment was discontinued.'),
(4, 2, NULL, 25, NULL, 'Early progress visible; metabolic tracking ongoing.');

INSERT INTO ai_insights (generated_by, insight_scope, scope_reference_id, prompt, insight_text) VALUES
(1, 'Dashboard', NULL, 'Analyze treatment outcomes and dropout risk.', 'Patients with adherence scores below 5 show higher discontinuation risk. Sleep-related cases may need earlier phone follow-up and simpler regimens.');
