USE ayushi_db;

INSERT INTO diseases (disease_name, ayurvedic_category, description) VALUES
('Amlapitta', 'Annavaha Srotas', 'Acidity and digestive discomfort linked with aggravated pitta'),
('Sandhivata', 'Vata Vyadhi', 'Joint pain and stiffness associated with vata imbalance'),
('Prameha', 'Mutravaha Srotas', 'Metabolic disorder requiring long-term follow-up'),
('Nidranasha', 'Manovaha Srotas', 'Insomnia and disturbed sleep patterns'),
('Vicharchika', 'Twak Vikara', 'Skin inflammation, itching, and recurrent rash patterns'),
('Kasa', 'Pranavaha Srotas', 'Cough and respiratory irritation requiring follow-up'),
('Artava Dushti', 'Stree Roga', 'Menstrual health disorders and cycle irregularity'),
('Bala Agnimandya', 'Bal Roga', 'Pediatric low appetite and weak digestive fire')
ON DUPLICATE KEY UPDATE
  ayurvedic_category = VALUES(ayurvedic_category),
  description = VALUES(description);

INSERT INTO medicines (medicine_name, medicine_type, primary_use) VALUES
('Guduchi Ghana Tablet', 'Tablet', 'Immunity and inflammatory support'),
('Haridra Khanda', 'Churna', 'Skin allergy and itching support'),
('Nimbadi Churna', 'Churna', 'Skin detoxification and pitta-kapha support'),
('Sitopaladi Churna', 'Churna', 'Cough and throat irritation support'),
('Talisadi Churna', 'Churna', 'Respiratory congestion and digestion support'),
('Yashtimadhu Churna', 'Churna', 'Gastric burning and throat soothing support'),
('Hingvastak Churna', 'Churna', 'Digestive fire and bloating support'),
('Chandraprabha Vati', 'Tablet', 'Metabolic and urinary support'),
('Kumaryasava', 'Asava', 'Menstrual cycle and digestive support'),
('Shatavari Ghrita', 'Ghrita', 'Women health and pitta support'),
('Brahmi Ghrita', 'Ghrita', 'Sleep, memory, and mental calm support'),
('Bala Taila', 'Taila', 'Pediatric strength and vata support')
ON DUPLICATE KEY UPDATE
  medicine_type = VALUES(medicine_type),
  primary_use = VALUES(primary_use);

DROP TEMPORARY TABLE IF EXISTS seed_cases;
CREATE TEMPORARY TABLE seed_cases (
  full_name VARCHAR(120),
  gender ENUM('Female', 'Male', 'Other'),
  date_of_birth DATE,
  phone VARCHAR(20),
  city VARCHAR(80),
  occupation VARCHAR(100),
  first_visit_date DATE,
  doctor_email VARCHAR(150),
  disease_name VARCHAR(120),
  severity ENUM('Mild', 'Moderate', 'Severe'),
  diagnosis_date DATE,
  symptoms TEXT,
  dominant_dosha ENUM('Vata', 'Pitta', 'Kapha', 'Vata-Pitta', 'Pitta-Kapha', 'Vata-Kapha', 'Tridosha'),
  vata_score TINYINT,
  pitta_score TINYINT,
  kapha_score TINYINT,
  prakriti_notes TEXT,
  plan_name VARCHAR(140),
  start_date DATE,
  expected_end_date DATE,
  diet_advice TEXT,
  lifestyle_advice TEXT,
  status ENUM('Draft', 'Active', 'Completed', 'Paused'),
  outcome_name ENUM('Cured', 'Ongoing', 'Left Treatment'),
  outcome_date DATE,
  improvement_percent TINYINT,
  reason_left TEXT,
  outcome_summary TEXT
);

INSERT INTO seed_cases VALUES
('Suresh Patil', 'Male', '1982-03-14', '9888800005', 'Dharwad', 'Sales Executive', '2025-10-14', 'meera@ayushi.test', 'Amlapitta', 'Moderate', '2025-10-14', 'Burning epigastric pain, sour belching, late dinners, and disturbed bowel pattern.', 'Pitta', 22, 62, 16, 'Strong pitta presentation with heat and acidity triggers.', 'Amlapitta Cooling Follow-up', '2025-10-14', '2025-12-20', 'Cooling meals, avoid sour curd and late-night tea.', 'Fixed lunch timing and 10 minute post-meal walk.', 'Completed', 'Cured', '2025-12-16', 84, NULL, 'Acidity reduced substantially with medicine and food timing adherence.'),
('Neha Menon', 'Female', '1992-08-09', '9888800006', 'Kochi', 'Marketing Lead', '2026-02-03', 'meera@ayushi.test', 'Amlapitta', 'Mild', '2026-02-03', 'Mild reflux, bloating after travel, irregular breakfast.', 'Pitta-Kapha', 20, 48, 32, 'Pitta-kapha digestion pattern with stress-linked meals.', 'Amlapitta Travel Diet Plan', '2026-02-03', '2026-04-03', 'Warm simple breakfast, reduce fried snacks during travel.', 'Meal reminder and hydration tracking.', 'Active', 'Ongoing', NULL, 55, NULL, 'Symptoms improving but still linked to travel days.'),
('Lakshmi Rao', 'Female', '1962-11-30', '9888800007', 'Hyderabad', 'Retired Principal', '2025-09-22', 'meera@ayushi.test', 'Sandhivata', 'Severe', '2025-09-22', 'Bilateral knee pain, morning stiffness, cracking joints, disturbed walking.', 'Vata', 66, 18, 16, 'Classic vata aggravation with dryness and stiffness.', 'Senior Joint Mobility Protocol', '2025-09-22', '2025-12-22', 'Warm cooked food, sesame, avoid refrigerated food.', 'Daily abhyanga and supported mobility routine.', 'Completed', 'Cured', '2025-12-21', 76, NULL, 'Pain score improved and walking distance increased.'),
('Ajay Bhat', 'Male', '1971-05-18', '9888800008', 'Mangalore', 'Shop Owner', '2025-12-04', 'meera@ayushi.test', 'Sandhivata', 'Moderate', '2025-12-04', 'Knee stiffness after long standing and inconsistent medicine use.', 'Vata-Kapha', 54, 18, 28, 'Vata-kapha stiffness worsened by standing work.', 'Sandhivata Shopkeeper Follow-up', '2025-12-04', '2026-02-28', 'Warm meals, reduce dry snacks, add ginger soup.', 'Micro-breaks every 90 minutes and oil massage.', 'Paused', 'Left Treatment', '2026-01-09', 20, 'Stopped visits during business travel season.', 'Could not reach clinical conclusion due to missed follow-ups.'),
('Dinesh Shah', 'Male', '1978-01-25', '9888800009', 'Ahmedabad', 'Accountant', '2025-11-17', 'arjun@ayushi.test', 'Prameha', 'Moderate', '2025-11-17', 'Frequent urination, fatigue, sugar cravings, central weight gain.', 'Kapha', 22, 20, 58, 'Kapha dominance with sedentary routine.', 'Prameha Metabolic Discipline Plan', '2025-11-17', '2026-03-17', 'Barley, millet, bitter vegetables, avoid sweets.', 'Post-meal walks and weekly waist tracking.', 'Active', 'Ongoing', NULL, 48, NULL, 'Early improvement with diet adherence, still ongoing.'),
('Pooja Verma', 'Female', '1986-06-04', '9888800010', 'Jaipur', 'HR Manager', '2025-10-29', 'arjun@ayushi.test', 'Prameha', 'Mild', '2025-10-29', 'Mild metabolic symptoms with afternoon fatigue and weight gain.', 'Pitta-Kapha', 18, 36, 46, 'Kapha metabolic pattern with pitta appetite swings.', 'Prameha Early Correction Plan', '2025-10-29', '2026-01-29', 'Low refined sugar, early dinner, add methi and barley.', 'Daily 35 minute walk and sleep discipline.', 'Completed', 'Cured', '2026-01-24', 70, NULL, 'Fatigue and sugar cravings improved with strong routine adherence.'),
('Ananya Sen', 'Female', '1999-09-12', '9888800011', 'Kolkata', 'Student', '2025-12-07', 'arjun@ayushi.test', 'Nidranasha', 'Mild', '2025-12-07', 'Delayed sleep onset, exam stress, light sleep.', 'Vata-Pitta', 44, 38, 18, 'Vata-pitta mental overactivity with irregular study hours.', 'Student Sleep Reset Plan', '2025-12-07', '2026-02-07', 'Warm dinner, avoid caffeine after noon.', 'Fixed sleep window, screen cut-off, foot massage.', 'Completed', 'Cured', '2026-02-02', 82, NULL, 'Sleep onset improved and daytime fatigue reduced.'),
('Vikram Desai', 'Male', '1984-04-28', '9888800012', 'Mumbai', 'Product Manager', '2026-01-13', 'arjun@ayushi.test', 'Nidranasha', 'Severe', '2026-01-13', 'Sleep under five hours, work stress, palpitations before bed.', 'Vata-Pitta', 52, 34, 14, 'High vata with pitta-driven work intensity.', 'Executive Sleep Stabilization Plan', '2026-01-13', '2026-04-13', 'Light warm dinner, reduce stimulant food.', 'Evening shutdown ritual and breathing practice.', 'Active', 'Ongoing', NULL, 40, NULL, 'Partial improvement; work stress remains a trigger.'),
('Priya S', 'Female', '1990-07-22', '9888800013', 'Coimbatore', 'Textile Designer', '2025-11-05', 'meera@ayushi.test', 'Vicharchika', 'Moderate', '2025-11-05', 'Itching, dry patches, recurring flare after dust exposure.', 'Pitta-Kapha', 24, 42, 34, 'Skin flare pattern with pitta-kapha involvement.', 'Vicharchika Skin Balance Plan', '2025-11-05', '2026-02-05', 'Avoid sour fermented food and heavy sweets.', 'Fabric exposure diary and gentle skin routine.', 'Active', 'Ongoing', NULL, 45, NULL, 'Itching has reduced, but occupational exposure continues.'),
('Iqbal Ahmed', 'Male', '1981-02-17', '9888800014', 'Lucknow', 'Chef', '2025-12-19', 'meera@ayushi.test', 'Vicharchika', 'Severe', '2025-12-19', 'Red itchy plaques, sweating aggravation, missed diet restrictions.', 'Pitta', 20, 60, 20, 'Pitta skin flare worsened by kitchen heat.', 'Vicharchika Heat Exposure Plan', '2025-12-19', '2026-03-19', 'Avoid deep fried and very spicy tasting sessions.', 'Cooling routine after work and follow-up photos.', 'Paused', 'Left Treatment', '2026-01-30', 16, 'Stopped because work schedule prevented follow-up.', 'Incomplete conclusion due to poor continuity.'),
('Ritu Malhotra', 'Female', '1994-12-02', '9888800015', 'Delhi', 'Software Engineer', '2025-09-18', 'arjun@ayushi.test', 'Vicharchika', 'Mild', '2025-09-18', 'Mild eczema-like patches with screen stress and late nights.', 'Vata-Pitta', 46, 36, 18, 'Vata-pitta dryness and stress-linked skin response.', 'Mild Vicharchika Repair Plan', '2025-09-18', '2025-12-18', 'Hydrating warm meals and reduce packaged snacks.', 'Sleep discipline and gentle oiling on dry areas.', 'Completed', 'Cured', '2025-12-12', 88, NULL, 'Skin patches settled with diet and routine correction.'),
('Omar Siddiqui', 'Male', '2001-05-06', '9888800016', 'Bhopal', 'Student', '2025-10-11', 'arjun@ayushi.test', 'Kasa', 'Moderate', '2025-10-11', 'Dry cough, throat irritation, worse at night.', 'Vata-Kapha', 42, 18, 40, 'Vata-kapha respiratory pattern after seasonal change.', 'Kasa Night Cough Plan', '2025-10-11', '2025-12-11', 'Warm food, avoid cold drinks and curd at night.', 'Steam inhalation and sleep posture adjustment.', 'Completed', 'Cured', '2025-12-05', 78, NULL, 'Night cough reduced and sleep improved.'),
('Gayatri Pillai', 'Female', '1974-03-09', '9888800017', 'Thiruvananthapuram', 'Music Teacher', '2026-01-21', 'meera@ayushi.test', 'Kasa', 'Severe', '2026-01-21', 'Productive cough, throat strain after singing classes.', 'Kapha', 20, 18, 62, 'Kapha accumulation with vocal strain.', 'Kasa Vocal Recovery Plan', '2026-01-21', '2026-04-21', 'Light warm food, avoid dairy at night.', 'Voice rest blocks and warm water sipping.', 'Active', 'Ongoing', NULL, 35, NULL, 'Cough intensity reduced but voice load remains high.'),
('Chandan Gowda', 'Male', '1989-10-27', '9888800018', 'Bengaluru', 'Fitness Trainer', '2025-09-07', 'meera@ayushi.test', 'Kasa', 'Mild', '2025-09-07', 'Post-viral cough, occasional wheeze after cold drinks.', 'Pitta-Kapha', 22, 34, 44, 'Kapha respiratory residue with pitta heat sensitivity.', 'Post Viral Kasa Recovery Plan', '2025-09-07', '2025-10-28', 'Avoid cold smoothies and late-night heavy meals.', 'Breathing drills and warm hydration.', 'Completed', 'Cured', '2025-10-24', 91, NULL, 'Cough resolved and exercise tolerance restored.'),
('Radhika Sinha', 'Female', '1997-01-15', '9888800019', 'Patna', 'Civil Services Aspirant', '2025-11-27', 'arjun@ayushi.test', 'Artava Dushti', 'Moderate', '2025-11-27', 'Irregular cycles, cramps, stress-linked appetite changes.', 'Vata-Pitta', 48, 34, 18, 'Cycle irregularity with vata-pitta stress pattern.', 'Artava Cycle Regulation Plan', '2025-11-27', '2026-03-27', 'Warm meals, sesame, reduce packaged snacks.', 'Cycle diary, stress breaks, and sleep timing.', 'Active', 'Ongoing', NULL, 52, NULL, 'Pain reduced; cycle regularity still being monitored.'),
('Sneha Reddy', 'Female', '1991-07-03', '9888800020', 'Hyderabad', 'Architect', '2025-12-15', 'meera@ayushi.test', 'Artava Dushti', 'Severe', '2025-12-15', 'Severe cramps, irregular cycle, missed follow-up due to travel.', 'Vata', 62, 22, 16, 'Vata disturbance with pain and irregularity.', 'Artava Pain Reduction Plan', '2025-12-15', '2026-03-15', 'Warm cooked food, avoid fasting and cold food.', 'Heat therapy, cycle diary, and rest planning.', 'Paused', 'Left Treatment', '2026-01-22', 22, 'Patient moved cities and did not continue follow-up.', 'Clinical conclusion incomplete due to discontinuation.'),
('Tara Dsouza', 'Female', '1988-09-20', '9888800021', 'Goa', 'Journalist', '2025-10-02', 'arjun@ayushi.test', 'Artava Dushti', 'Mild', '2025-10-02', 'Mild cycle irregularity and premenstrual headache.', 'Pitta', 20, 58, 22, 'Pitta cycle pattern with heat and headaches.', 'Artava Pitta Balance Plan', '2025-10-02', '2025-12-30', 'Cooling food, reduce coffee and sour foods.', 'Regular meals and headache trigger journal.', 'Completed', 'Cured', '2025-12-28', 80, NULL, 'Cycle symptoms stabilized over three follow-ups.'),
('Aarav Prakash', 'Male', '2017-04-11', '9888800022', 'Bengaluru', 'Student', '2025-11-09', 'meera@ayushi.test', 'Bala Agnimandya', 'Mild', '2025-11-09', 'Low appetite, slow eating, occasional bloating.', 'Vata-Kapha', 44, 18, 38, 'Childhood agni weakness with vata-kapha pattern.', 'Bala Digestive Fire Plan', '2025-11-09', '2026-01-09', 'Small warm meals, ginger-jeera support as advised.', 'Meal routine and no screen during meals.', 'Completed', 'Cured', '2026-01-04', 86, NULL, 'Appetite and meal completion improved.'),
('Diya Nair', 'Female', '2015-12-24', '9888800023', 'Kochi', 'Student', '2026-01-08', 'arjun@ayushi.test', 'Bala Agnimandya', 'Moderate', '2026-01-08', 'Poor appetite, picky eating, constipation tendency.', 'Kapha', 24, 18, 58, 'Kapha digestive sluggishness and low hunger.', 'Bala Appetite Correction Plan', '2026-01-08', '2026-03-08', 'Warm light food, avoid bakery snacks.', 'Family meal routine and weekly bowel tracking.', 'Active', 'Ongoing', NULL, 44, NULL, 'Appetite improving slowly with family compliance.'),
('Kabir Sharma', 'Male', '2018-08-19', '9888800024', 'Pune', 'Student', '2025-12-02', 'meera@ayushi.test', 'Bala Agnimandya', 'Moderate', '2025-12-02', 'Low appetite, recurrent stomach discomfort, missed follow-up.', 'Vata', 60, 18, 22, 'Vata digestive irregularity with inconsistent routine.', 'Bala Vata Digestion Plan', '2025-12-02', '2026-02-02', 'Warm soft food, avoid dry snacks.', 'Parent-supervised routine and early dinner.', 'Paused', 'Left Treatment', '2026-01-03', 18, 'Family did not attend scheduled follow-up.', 'Insufficient continuity for conclusion.');

INSERT INTO patients (registered_by, full_name, gender, date_of_birth, phone, city, occupation, first_visit_date)
SELECT u.user_id, sc.full_name, sc.gender, sc.date_of_birth, sc.phone, sc.city, sc.occupation, sc.first_visit_date
FROM seed_cases sc
JOIN users u ON u.email = sc.doctor_email
WHERE NOT EXISTS (SELECT 1 FROM patients p WHERE p.phone = sc.phone);

INSERT INTO prakriti_profiles (patient_id, vata_score, pitta_score, kapha_score, dominant_dosha, notes)
SELECT p.patient_id, sc.vata_score, sc.pitta_score, sc.kapha_score, sc.dominant_dosha, sc.prakriti_notes
FROM seed_cases sc
JOIN patients p ON p.phone = sc.phone
ON DUPLICATE KEY UPDATE
  vata_score = VALUES(vata_score),
  pitta_score = VALUES(pitta_score),
  kapha_score = VALUES(kapha_score),
  dominant_dosha = VALUES(dominant_dosha),
  notes = VALUES(notes);

INSERT INTO patient_diagnoses (patient_id, disease_id, diagnosed_by, severity, diagnosis_date, symptoms)
SELECT p.patient_id, d.disease_id, u.user_id, sc.severity, sc.diagnosis_date, sc.symptoms
FROM seed_cases sc
JOIN patients p ON p.phone = sc.phone
JOIN diseases d ON d.disease_name = sc.disease_name
JOIN users u ON u.email = sc.doctor_email
ON DUPLICATE KEY UPDATE
  severity = VALUES(severity),
  symptoms = VALUES(symptoms);

INSERT INTO treatment_plans (diagnosis_id, doctor_id, plan_name, start_date, expected_end_date, diet_advice, lifestyle_advice, status)
SELECT pd.diagnosis_id, u.user_id, sc.plan_name, sc.start_date, sc.expected_end_date, sc.diet_advice, sc.lifestyle_advice, sc.status
FROM seed_cases sc
JOIN patients p ON p.phone = sc.phone
JOIN diseases d ON d.disease_name = sc.disease_name
JOIN patient_diagnoses pd ON pd.patient_id = p.patient_id AND pd.disease_id = d.disease_id AND pd.diagnosis_date = sc.diagnosis_date
JOIN users u ON u.email = sc.doctor_email
WHERE NOT EXISTS (SELECT 1 FROM treatment_plans tp WHERE tp.plan_name = sc.plan_name);

DROP TEMPORARY TABLE IF EXISTS seed_plan_medicines;
CREATE TEMPORARY TABLE seed_plan_medicines (
  plan_name VARCHAR(140),
  medicine_name VARCHAR(140),
  dosage VARCHAR(80),
  frequency VARCHAR(80),
  duration_days INT,
  instructions VARCHAR(200)
);

INSERT INTO seed_plan_medicines VALUES
('Amlapitta Cooling Follow-up', 'Avipattikar Churna', '3g', 'Twice daily', 45, 'After meals with lukewarm water'),
('Amlapitta Cooling Follow-up', 'Yashtimadhu Churna', '2g', 'Once daily', 30, 'Before bedtime with warm water'),
('Amlapitta Travel Diet Plan', 'Avipattikar Churna', '2g', 'Twice daily', 30, 'After meals during travel days'),
('Amlapitta Travel Diet Plan', 'Hingvastak Churna', '1g', 'Once daily', 21, 'Before lunch for bloating'),
('Senior Joint Mobility Protocol', 'Dashmool Kashayam', '20ml', 'Twice daily', 60, 'Before food with warm water'),
('Senior Joint Mobility Protocol', 'Mahanarayana Taila', 'External', 'Once daily', 75, 'Warm application before bath'),
('Sandhivata Shopkeeper Follow-up', 'Dashmool Kashayam', '15ml', 'Twice daily', 45, 'Before meals'),
('Sandhivata Shopkeeper Follow-up', 'Mahanarayana Taila', 'External', 'Once daily', 45, 'Apply to knees after work'),
('Prameha Metabolic Discipline Plan', 'Chandraprabha Vati', '1 tablet', 'Twice daily', 60, 'After meals'),
('Prameha Metabolic Discipline Plan', 'Triphala Churna', '3g', 'At bedtime', 60, 'With warm water'),
('Prameha Early Correction Plan', 'Chandraprabha Vati', '1 tablet', 'Once daily', 45, 'After dinner'),
('Prameha Early Correction Plan', 'Guduchi Ghana Tablet', '1 tablet', 'Twice daily', 45, 'After meals'),
('Student Sleep Reset Plan', 'Ashwagandha Tablet', '1 tablet', 'At bedtime', 45, 'After dinner'),
('Student Sleep Reset Plan', 'Brahmi Ghrita', '5ml', 'At bedtime', 30, 'With warm milk'),
('Executive Sleep Stabilization Plan', 'Ashwagandha Tablet', '1 tablet', 'At bedtime', 60, 'After dinner'),
('Executive Sleep Stabilization Plan', 'Brahmi Ghrita', '5ml', 'At bedtime', 45, 'With warm milk'),
('Vicharchika Skin Balance Plan', 'Haridra Khanda', '3g', 'Twice daily', 45, 'After food'),
('Vicharchika Skin Balance Plan', 'Nimbadi Churna', '2g', 'Once daily', 45, 'With warm water'),
('Vicharchika Heat Exposure Plan', 'Haridra Khanda', '3g', 'Twice daily', 45, 'After food'),
('Vicharchika Heat Exposure Plan', 'Guduchi Ghana Tablet', '1 tablet', 'Twice daily', 45, 'After meals'),
('Mild Vicharchika Repair Plan', 'Nimbadi Churna', '2g', 'Once daily', 30, 'After dinner'),
('Mild Vicharchika Repair Plan', 'Guduchi Ghana Tablet', '1 tablet', 'Once daily', 30, 'After lunch'),
('Kasa Night Cough Plan', 'Sitopaladi Churna', '2g', 'Thrice daily', 21, 'With honey as advised'),
('Kasa Night Cough Plan', 'Talisadi Churna', '2g', 'Twice daily', 21, 'After meals'),
('Kasa Vocal Recovery Plan', 'Sitopaladi Churna', '2g', 'Thrice daily', 30, 'With honey as advised'),
('Kasa Vocal Recovery Plan', 'Yashtimadhu Churna', '2g', 'Twice daily', 30, 'For throat soothing'),
('Post Viral Kasa Recovery Plan', 'Sitopaladi Churna', '2g', 'Twice daily', 21, 'With honey as advised'),
('Post Viral Kasa Recovery Plan', 'Talisadi Churna', '1g', 'Once daily', 14, 'After dinner'),
('Artava Cycle Regulation Plan', 'Kumaryasava', '15ml', 'Twice daily', 60, 'After meals with equal water'),
('Artava Cycle Regulation Plan', 'Shatavari Ghrita', '5ml', 'Once daily', 45, 'With warm milk'),
('Artava Pain Reduction Plan', 'Kumaryasava', '15ml', 'Twice daily', 45, 'After meals with equal water'),
('Artava Pain Reduction Plan', 'Dashmool Kashayam', '15ml', 'Once daily', 30, 'Before dinner'),
('Artava Pitta Balance Plan', 'Shatavari Ghrita', '5ml', 'Once daily', 45, 'With warm milk'),
('Artava Pitta Balance Plan', 'Kumaryasava', '10ml', 'Once daily', 45, 'After lunch'),
('Bala Digestive Fire Plan', 'Hingvastak Churna', '500mg', 'Twice daily', 30, 'After food as advised'),
('Bala Digestive Fire Plan', 'Triphala Churna', '1g', 'At bedtime', 21, 'With warm water as advised'),
('Bala Appetite Correction Plan', 'Hingvastak Churna', '500mg', 'Twice daily', 45, 'After food as advised'),
('Bala Appetite Correction Plan', 'Bala Taila', 'External', 'Once daily', 45, 'Gentle application before bath'),
('Bala Vata Digestion Plan', 'Hingvastak Churna', '500mg', 'Twice daily', 30, 'After food as advised'),
('Bala Vata Digestion Plan', 'Bala Taila', 'External', 'Once daily', 30, 'Gentle abdominal application');

INSERT IGNORE INTO treatment_plan_medicines (plan_id, medicine_id, dosage, frequency, duration_days, instructions)
SELECT tp.plan_id, m.medicine_id, spm.dosage, spm.frequency, spm.duration_days, spm.instructions
FROM seed_plan_medicines spm
JOIN treatment_plans tp ON tp.plan_name = spm.plan_name
JOIN medicines m ON m.medicine_name = spm.medicine_name;

DROP TEMPORARY TABLE IF EXISTS seed_visits;
CREATE TEMPORARY TABLE seed_visits (
  plan_name VARCHAR(140),
  visit_date DATE,
  weight_kg DECIMAL(5,2),
  symptom_score TINYINT,
  adherence_score TINYINT,
  doctor_notes TEXT,
  next_follow_up DATE
);

INSERT INTO seed_visits VALUES
('Amlapitta Cooling Follow-up', '2025-10-14', 72.4, 8, 6, 'Baseline acidity and irregular meal schedule.', '2025-10-28'),
('Amlapitta Cooling Follow-up', '2025-10-28', 72.0, 5, 8, 'Burning reduced after diet correction.', '2025-11-18'),
('Amlapitta Cooling Follow-up', '2025-12-16', 71.2, 2, 9, 'Stable improvement and no late-night acidity.', NULL),
('Amlapitta Travel Diet Plan', '2026-02-03', 61.0, 6, 5, 'Travel food triggering reflux.', '2026-02-17'),
('Amlapitta Travel Diet Plan', '2026-02-17', 60.8, 4, 7, 'Better breakfast routine, mild bloating remains.', '2026-03-03'),
('Senior Joint Mobility Protocol', '2025-09-22', 69.5, 9, 7, 'Baseline knee stiffness and pain.', '2025-10-13'),
('Senior Joint Mobility Protocol', '2025-10-13', 69.0, 6, 8, 'Walking confidence improved.', '2025-11-10'),
('Senior Joint Mobility Protocol', '2025-12-21', 68.4, 3, 9, 'Pain controlled and stairs manageable.', NULL),
('Sandhivata Shopkeeper Follow-up', '2025-12-04', 82.1, 7, 4, 'Standing work aggravates stiffness.', '2025-12-18'),
('Sandhivata Shopkeeper Follow-up', '2026-01-09', 82.3, 6, 3, 'Missed oil application and follow-up adherence low.', NULL),
('Prameha Metabolic Discipline Plan', '2025-11-17', 88.2, 7, 5, 'Baseline cravings and fatigue.', '2025-12-01'),
('Prameha Metabolic Discipline Plan', '2025-12-15', 86.9, 5, 7, 'Post-meal walks helping fatigue.', '2026-01-12'),
('Prameha Early Correction Plan', '2025-10-29', 74.5, 6, 7, 'Mild metabolic symptoms baseline.', '2025-11-19'),
('Prameha Early Correction Plan', '2025-12-03', 73.2, 3, 8, 'Sugar cravings reduced.', '2026-01-10'),
('Prameha Early Correction Plan', '2026-01-24', 72.8, 2, 9, 'Routine stable and symptoms reduced.', NULL),
('Student Sleep Reset Plan', '2025-12-07', 55.0, 7, 6, 'Sleep onset delayed during exams.', '2025-12-21'),
('Student Sleep Reset Plan', '2026-01-05', 55.1, 4, 8, 'Screen cut-off helping sleep onset.', '2026-02-02'),
('Student Sleep Reset Plan', '2026-02-02', 55.0, 2, 9, 'Sleeping within 30 minutes most nights.', NULL),
('Executive Sleep Stabilization Plan', '2026-01-13', 76.6, 9, 4, 'High work stress and poor sleep.', '2026-01-27'),
('Executive Sleep Stabilization Plan', '2026-02-10', 76.3, 6, 6, 'Some improvement but late calls continue.', '2026-03-03'),
('Vicharchika Skin Balance Plan', '2025-11-05', 59.4, 7, 5, 'Itching and dust-triggered flare.', '2025-11-19'),
('Vicharchika Skin Balance Plan', '2025-12-10', 59.2, 5, 7, 'Itching reduced but exposure continues.', '2026-01-07'),
('Vicharchika Heat Exposure Plan', '2025-12-19', 74.0, 8, 3, 'Kitchen heat and diet non-adherence.', '2026-01-02'),
('Vicharchika Heat Exposure Plan', '2026-01-30', 74.3, 7, 2, 'Lost to follow-up after work schedule changed.', NULL),
('Mild Vicharchika Repair Plan', '2025-09-18', 63.5, 5, 7, 'Mild dryness and stress triggers.', '2025-10-09'),
('Mild Vicharchika Repair Plan', '2025-11-06', 63.1, 2, 9, 'Skin patches nearly settled.', '2025-12-12'),
('Kasa Night Cough Plan', '2025-10-11', 68.4, 7, 6, 'Dry cough worse at night.', '2025-10-25'),
('Kasa Night Cough Plan', '2025-11-08', 68.1, 3, 8, 'Night cough much less frequent.', '2025-12-05'),
('Kasa Vocal Recovery Plan', '2026-01-21', 64.2, 8, 5, 'Productive cough and voice strain.', '2026-02-04'),
('Kasa Vocal Recovery Plan', '2026-02-18', 63.9, 6, 6, 'Cough reduced but voice load high.', '2026-03-11'),
('Post Viral Kasa Recovery Plan', '2025-09-07', 77.4, 5, 8, 'Post-viral cough with cold drink trigger.', '2025-09-21'),
('Post Viral Kasa Recovery Plan', '2025-10-24', 77.0, 1, 9, 'Cough resolved and breathing comfortable.', NULL),
('Artava Cycle Regulation Plan', '2025-11-27', 56.8, 7, 5, 'Irregular cycles and cramps baseline.', '2025-12-18'),
('Artava Cycle Regulation Plan', '2026-01-15', 56.6, 5, 7, 'Pain lower, cycle still under observation.', '2026-02-12'),
('Artava Pain Reduction Plan', '2025-12-15', 60.5, 9, 4, 'Severe cramps and missed rest.', '2025-12-29'),
('Artava Pain Reduction Plan', '2026-01-22', 60.2, 7, 3, 'Moved cities and follow-up stopped.', NULL),
('Artava Pitta Balance Plan', '2025-10-02', 58.4, 6, 7, 'Headache and pitta cycle symptoms.', '2025-10-30'),
('Artava Pitta Balance Plan', '2025-12-28', 58.0, 2, 9, 'Symptoms stable over two cycles.', NULL),
('Bala Digestive Fire Plan', '2025-11-09', 24.5, 6, 7, 'Low appetite and slow meals.', '2025-11-23'),
('Bala Digestive Fire Plan', '2026-01-04', 25.2, 2, 9, 'Appetite improved and bloating reduced.', NULL),
('Bala Appetite Correction Plan', '2026-01-08', 29.6, 7, 5, 'Picky eating and constipation tendency.', '2026-01-22'),
('Bala Appetite Correction Plan', '2026-02-12', 30.0, 5, 6, 'Family routine improving slowly.', '2026-03-05'),
('Bala Vata Digestion Plan', '2025-12-02', 22.8, 7, 4, 'Irregular eating and stomach discomfort.', '2025-12-16'),
('Bala Vata Digestion Plan', '2026-01-03', 22.9, 6, 2, 'Family missed follow-up and stopped routine.', NULL);

INSERT INTO visits (plan_id, visit_date, weight_kg, symptom_score, adherence_score, doctor_notes, next_follow_up)
SELECT tp.plan_id, sv.visit_date, sv.weight_kg, sv.symptom_score, sv.adherence_score, sv.doctor_notes, sv.next_follow_up
FROM seed_visits sv
JOIN treatment_plans tp ON tp.plan_name = sv.plan_name
WHERE NOT EXISTS (
  SELECT 1 FROM visits v
  WHERE v.plan_id = tp.plan_id AND v.visit_date = sv.visit_date
);

INSERT INTO treatment_outcomes (plan_id, outcome_category_id, outcome_date, improvement_percent, reason_left, summary)
SELECT tp.plan_id, oc.outcome_category_id, sc.outcome_date, sc.improvement_percent, sc.reason_left, sc.outcome_summary
FROM seed_cases sc
JOIN treatment_plans tp ON tp.plan_name = sc.plan_name
JOIN outcome_categories oc ON oc.category_name = sc.outcome_name
ON DUPLICATE KEY UPDATE
  outcome_category_id = VALUES(outcome_category_id),
  outcome_date = VALUES(outcome_date),
  improvement_percent = VALUES(improvement_percent),
  reason_left = VALUES(reason_left),
  summary = VALUES(summary);

INSERT INTO ai_insights (generated_by, insight_scope, scope_reference_id, prompt, insight_text)
SELECT u.user_id, 'Dashboard', NULL, 'Expanded seed dataset pattern summary',
       'Expanded cohort data shows stronger improvement in Amlapitta, Kasa, and mild Vicharchika cases when adherence remains above 7. Left Treatment cases cluster around low adherence and missed second follow-up visits.'
FROM users u
WHERE u.email = 'admin@ayushi.test'
  AND NOT EXISTS (
    SELECT 1 FROM ai_insights ai
    WHERE ai.prompt = 'Expanded seed dataset pattern summary'
  );
