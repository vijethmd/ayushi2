import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const BULK_CASES = 320;
const PHONE_START = 9797900000;

const diseases = [
  {
    name: "Amlapitta",
    symptoms: ["acid reflux", "sour belching", "post-meal burning", "bloating"],
    plans: ["Pitta Digestive Cooling", "Acidity Routine Correction"],
    medicines: ["Avipattikar Churna", "Yashtimadhu Churna"],
    diet: "Cooling meals, avoid sour food, fried snacks, and late-night tea.",
    lifestyle: "Regular meal timing, early dinner, and post-meal walking."
  },
  {
    name: "Sandhivata",
    symptoms: ["knee stiffness", "joint cracking", "morning pain", "reduced walking comfort"],
    plans: ["Vata Joint Mobility", "Sandhi Pain Follow-up"],
    medicines: ["Dashmool Kashayam", "Mahanarayana Taila"],
    diet: "Warm cooked food, sesame preparations, avoid refrigerated meals.",
    lifestyle: "Daily abhyanga, gentle mobility work, and rest after long standing."
  },
  {
    name: "Prameha",
    symptoms: ["frequent urination", "fatigue", "sugar cravings", "weight gain"],
    plans: ["Metabolic Discipline", "Prameha Lifestyle Reset"],
    medicines: ["Chandraprabha Vati", "Triphala Churna"],
    diet: "Barley, millet, bitter vegetables, and reduced refined sugar.",
    lifestyle: "Post-meal walking, weekly weight tracking, and sleep discipline."
  },
  {
    name: "Nidranasha",
    symptoms: ["delayed sleep onset", "light sleep", "fatigue", "bedtime anxiety"],
    plans: ["Sleep Restoration", "Manovaha Calm Routine"],
    medicines: ["Ashwagandha Tablet", "Brahmi Ghrita"],
    diet: "Light warm dinner and no caffeine after noon.",
    lifestyle: "Fixed sleep window, screen cut-off, breathing practice, and foot massage."
  },
  {
    name: "Vicharchika",
    symptoms: ["itching", "dry patches", "skin redness", "dust-triggered flare"],
    plans: ["Skin Balance", "Twak Flare Reduction"],
    medicines: ["Haridra Khanda", "Nimbadi Churna"],
    diet: "Avoid sour fermented food, heavy sweets, and excess spice.",
    lifestyle: "Skin trigger diary, gentle routine, and follow-up photos."
  },
  {
    name: "Kasa",
    symptoms: ["dry cough", "throat irritation", "night cough", "mild congestion"],
    plans: ["Respiratory Recovery", "Kasa Night Relief"],
    medicines: ["Sitopaladi Churna", "Talisadi Churna"],
    diet: "Warm food, avoid cold drinks, curd at night, and heavy dinners.",
    lifestyle: "Steam inhalation, warm water sipping, and voice rest when needed."
  },
  {
    name: "Artava Dushti",
    symptoms: ["irregular cycle", "cramps", "premenstrual headache", "stress-linked appetite"],
    plans: ["Cycle Regulation", "Artava Pain Reduction"],
    medicines: ["Kumaryasava", "Shatavari Ghrita"],
    diet: "Warm meals, sesame support, reduce coffee and packaged snacks.",
    lifestyle: "Cycle diary, sleep timing, stress breaks, and planned rest."
  },
  {
    name: "Bala Agnimandya",
    symptoms: ["low appetite", "slow eating", "bloating", "constipation tendency"],
    plans: ["Bala Digestive Fire", "Child Appetite Correction"],
    medicines: ["Hingvastak Churna", "Bala Taila"],
    diet: "Small warm meals, avoid bakery snacks, and simple digestive spices as advised.",
    lifestyle: "Family meal routine, no screen during meals, and bowel tracking."
  }
];

const firstNames = [
  "Aditi", "Rahul", "Meera", "Karthik", "Isha", "Varun", "Nisha", "Ramesh",
  "Sanjana", "Dev", "Leela", "Nikhil", "Tanvi", "Arun", "Maya", "Rohit",
  "Sahana", "Vivek", "Kiran", "Anjali", "Tarun", "Rhea", "Naveen", "Pallavi",
  "Kabir", "Divya", "Aarav", "Diya", "Irfan", "Gayatri", "Harsh", "Lina"
];
const lastNames = [
  "Sharma", "Nair", "Rao", "Patil", "Menon", "Iyer", "Khan", "Reddy",
  "Pillai", "Kulkarni", "Sen", "Bhat", "Verma", "Gowda", "Sinha", "Desai"
];
const cities = [
  "Bengaluru", "Mysuru", "Chennai", "Hyderabad", "Pune", "Mumbai", "Kochi", "Jaipur",
  "Delhi", "Kolkata", "Coimbatore", "Lucknow", "Dharwad", "Goa", "Bhopal", "Patna"
];
const occupations = [
  "Teacher", "Engineer", "Designer", "Consultant", "Student", "Manager", "Chef", "Architect",
  "Accountant", "Shop Owner", "Journalist", "Retired Officer", "Fitness Trainer", "Musician"
];
const doshas = ["Vata", "Pitta", "Kapha", "Vata-Pitta", "Pitta-Kapha", "Vata-Kapha", "Tridosha"];
const severities = ["Mild", "Moderate", "Severe"];
const doctors = ["meera@ayushi.test", "arjun@ayushi.test"];

function pad(value) {
  return String(value).padStart(2, "0");
}

function dateFrom(base, offsetDays) {
  const date = new Date(`${base}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function prakritiScores(dosha, index) {
  const base = {
    Vata: [62, 20, 18],
    Pitta: [22, 60, 18],
    Kapha: [22, 20, 58],
    "Vata-Pitta": [46, 38, 16],
    "Pitta-Kapha": [20, 42, 38],
    "Vata-Kapha": [44, 18, 38],
    Tridosha: [34, 33, 33]
  }[dosha];
  const wiggle = (index % 7) - 3;
  return [
    clamp(base[0] + wiggle, 0, 100),
    clamp(base[1] - wiggle, 0, 100),
    clamp(base[2], 0, 100)
  ];
}

function caseFor(index) {
  const disease = diseases[index % diseases.length];
  const fullName = `${firstNames[index % firstNames.length]} ${lastNames[(index * 3) % lastNames.length]} ${String(index + 1).padStart(3, "0")}`;
  const gender = disease.name === "Artava Dushti" ? "Female" : index % 5 === 0 ? "Female" : index % 5 === 1 ? "Male" : index % 5 === 2 ? "Female" : index % 5 === 3 ? "Male" : "Other";
  const age = disease.name === "Bala Agnimandya" ? 7 + (index % 5) : 24 + (index % 47);
  const birthYear = 2026 - age;
  const firstVisit = dateFrom("2025-05-01", index % 300);
  const severity = severities[index % severities.length];
  const dosha = doshas[(index + disease.name.length) % doshas.length];
  const [vata, pitta, kapha] = prakritiScores(dosha, index);
  const adherence = 4 + (index % 6);
  const outcomeCycle = index % 10;
  const outcome = outcomeCycle <= 4 ? "Cured" : outcomeCycle <= 7 ? "Ongoing" : "Left Treatment";
  const status = outcome === "Cured" ? "Completed" : outcome === "Ongoing" ? "Active" : "Paused";
  const improvement = outcome === "Cured" ? 72 + (index % 22) : outcome === "Ongoing" ? 34 + (index % 31) : 12 + (index % 20);
  const symptomStart = severity === "Severe" ? 9 : severity === "Moderate" ? 7 : 5;
  const symptomEnd = outcome === "Cured" ? 1 + (index % 3) : outcome === "Ongoing" ? 3 + (index % 3) : 6 + (index % 3);
  const planSuffix = `${String(index + 1).padStart(3, "0")}`;
  return {
    disease,
    fullName,
    gender,
    dateOfBirth: `${birthYear}-${pad((index % 12) + 1)}-${pad((index % 27) + 1)}`,
    phone: String(PHONE_START + index),
    city: cities[index % cities.length],
    occupation: disease.name === "Bala Agnimandya" ? "Student" : occupations[index % occupations.length],
    doctorEmail: doctors[index % doctors.length],
    severity,
    dosha,
    vata,
    pitta,
    kapha,
    firstVisit,
    planName: `${disease.plans[index % disease.plans.length]} ${planSuffix}`,
    status,
    outcome,
    improvement,
    symptomStart,
    symptomMid: Math.max(symptomEnd + 1, Math.round((symptomStart + symptomEnd) / 2)),
    symptomEnd,
    adherenceStart: adherence,
    adherenceMid: outcome === "Left Treatment" ? Math.max(2, adherence - 1) : Math.min(9, adherence + 1),
    adherenceEnd: outcome === "Cured" ? Math.min(10, adherence + 2) : outcome === "Ongoing" ? Math.min(9, adherence + 1) : Math.max(2, adherence - 2)
  };
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "ayushi_db"
  });

  const [users] = await conn.execute("SELECT user_id, email FROM users");
  const userByEmail = Object.fromEntries(users.map((user) => [user.email, user.user_id]));

  const [diseaseRows] = await conn.execute("SELECT disease_id, disease_name FROM diseases");
  const diseaseByName = Object.fromEntries(diseaseRows.map((disease) => [disease.disease_name, disease.disease_id]));

  const [medicineRows] = await conn.execute("SELECT medicine_id, medicine_name FROM medicines");
  const medicineByName = Object.fromEntries(medicineRows.map((medicine) => [medicine.medicine_name, medicine.medicine_id]));

  const [outcomeRows] = await conn.execute("SELECT outcome_category_id, category_name FROM outcome_categories");
  const outcomeByName = Object.fromEntries(outcomeRows.map((outcome) => [outcome.category_name, outcome.outcome_category_id]));

  await conn.beginTransaction();
  try {
    let insertedPatients = 0;
    for (let index = 0; index < BULK_CASES; index += 1) {
      const current = caseFor(index);
      const doctorId = userByEmail[current.doctorEmail];
      const diseaseId = diseaseByName[current.disease.name];

      const [[existingPatient]] = await conn.execute("SELECT patient_id FROM patients WHERE phone = ? LIMIT 1", [current.phone]);
      let patientId = existingPatient?.patient_id;

      if (!patientId) {
        const [patientResult] = await conn.execute(
          `INSERT INTO patients (registered_by, full_name, gender, date_of_birth, phone, city, occupation, first_visit_date)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [doctorId, current.fullName, current.gender, current.dateOfBirth, current.phone, current.city, current.occupation, current.firstVisit]
        );
        patientId = patientResult.insertId;
        insertedPatients += 1;
      }

      await conn.execute(
        `INSERT INTO prakriti_profiles (patient_id, vata_score, pitta_score, kapha_score, dominant_dosha, notes)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE vata_score = VALUES(vata_score), pitta_score = VALUES(pitta_score),
         kapha_score = VALUES(kapha_score), dominant_dosha = VALUES(dominant_dosha), notes = VALUES(notes)`,
        [
          patientId,
          current.vata,
          current.pitta,
          current.kapha,
          current.dosha,
          `${current.dosha} prakriti with ${current.disease.symptoms[0]} and ${current.disease.symptoms[1]} presentation.`
        ]
      );

      await conn.execute(
        `INSERT INTO patient_diagnoses (patient_id, disease_id, diagnosed_by, severity, diagnosis_date, symptoms)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE severity = VALUES(severity), symptoms = VALUES(symptoms)`,
        [
          patientId,
          diseaseId,
          doctorId,
          current.severity,
          current.firstVisit,
          `${current.disease.symptoms.join(", ")}. Severity captured as ${current.severity.toLowerCase()}.`
        ]
      );

      const [[diagnosis]] = await conn.execute(
        "SELECT diagnosis_id FROM patient_diagnoses WHERE patient_id = ? AND disease_id = ? AND diagnosis_date = ?",
        [patientId, diseaseId, current.firstVisit]
      );

      const [[existingPlan]] = await conn.execute("SELECT plan_id FROM treatment_plans WHERE plan_name = ? LIMIT 1", [current.planName]);
      let planId = existingPlan?.plan_id;

      if (!planId) {
        const [planResult] = await conn.execute(
          `INSERT INTO treatment_plans (diagnosis_id, doctor_id, plan_name, start_date, expected_end_date, diet_advice, lifestyle_advice, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            diagnosis.diagnosis_id,
            doctorId,
            current.planName,
            current.firstVisit,
            dateFrom(current.firstVisit, current.outcome === "Ongoing" ? 120 : 75),
            current.disease.diet,
            current.disease.lifestyle,
            current.status
          ]
        );
        planId = planResult.insertId;
      }

      for (let medIndex = 0; medIndex < current.disease.medicines.length; medIndex += 1) {
        const medicineName = current.disease.medicines[medIndex];
        await conn.execute(
          `INSERT IGNORE INTO treatment_plan_medicines (plan_id, medicine_id, dosage, frequency, duration_days, instructions)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            planId,
            medicineByName[medicineName],
            medIndex === 0 ? "2g" : "1 tablet",
            medIndex === 0 ? "Twice daily" : "Once daily",
            current.outcome === "Cured" ? 45 : 60,
            medIndex === 0 ? "After meals as advised" : "With warm water or milk as advised"
          ]
        );
      }

      const visits = [
        [current.firstVisit, current.symptomStart, current.adherenceStart, "Baseline assessment and treatment plan started.", dateFrom(current.firstVisit, 14)],
        [dateFrom(current.firstVisit, 21), current.symptomMid, current.adherenceMid, "Follow-up captured symptom and adherence movement.", dateFrom(current.firstVisit, 42)],
        [dateFrom(current.firstVisit, current.outcome === "Left Treatment" ? 42 : 63), current.symptomEnd, current.adherenceEnd, current.outcome === "Left Treatment" ? "Missed routine and discontinuation risk noted." : "Clinical response documented at follow-up.", current.outcome === "Cured" ? null : dateFrom(current.firstVisit, 84)]
      ];

      for (const [visitDate, symptomScore, adherenceScore, notes, nextFollowUp] of visits) {
        await conn.execute(
          `INSERT INTO visits (plan_id, visit_date, weight_kg, symptom_score, adherence_score, doctor_notes, next_follow_up)
           SELECT ?, ?, ?, ?, ?, ?, ?
           WHERE NOT EXISTS (SELECT 1 FROM visits WHERE plan_id = ? AND visit_date = ?)`,
          [
            planId,
            visitDate,
            current.disease.name === "Bala Agnimandya" ? 20 + (index % 16) : 50 + (index % 42),
            symptomScore,
            adherenceScore,
            notes,
            nextFollowUp,
            planId,
            visitDate
          ]
        );
      }

      await conn.execute(
        `INSERT INTO treatment_outcomes (plan_id, outcome_category_id, outcome_date, improvement_percent, reason_left, summary)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE outcome_category_id = VALUES(outcome_category_id), outcome_date = VALUES(outcome_date),
         improvement_percent = VALUES(improvement_percent), reason_left = VALUES(reason_left), summary = VALUES(summary)`,
        [
          planId,
          outcomeByName[current.outcome],
          current.outcome === "Ongoing" ? null : dateFrom(current.firstVisit, current.outcome === "Cured" ? 70 : 45),
          current.improvement,
          current.outcome === "Left Treatment" ? "Generated case: patient stopped follow-up before full clinical conclusion." : null,
          `${current.disease.name} generated cohort case with ${current.improvement}% improvement and ${current.outcome.toLowerCase()} outcome.`
        ]
      );
    }

    await conn.execute(
      `INSERT INTO ai_insights (generated_by, insight_scope, scope_reference_id, prompt, insight_text)
       SELECT ?, 'Dashboard', NULL, 'Bulk generated cohort insight',
              'Bulk seeded data gives each disease category a large enough cohort to compare medicine effectiveness, adherence, cured rate, and left-treatment risk.'
       WHERE NOT EXISTS (SELECT 1 FROM ai_insights WHERE prompt = 'Bulk generated cohort insight')`,
      [userByEmail["admin@ayushi.test"]]
    );

    await conn.commit();

    const [counts] = await conn.execute(
      `SELECT
        (SELECT COUNT(*) FROM patients) AS patients,
        (SELECT COUNT(*) FROM patient_diagnoses) AS diagnoses,
        (SELECT COUNT(*) FROM treatment_plans) AS plans,
        (SELECT COUNT(*) FROM treatment_plan_medicines) AS planMedicines,
        (SELECT COUNT(*) FROM visits) AS visits,
        (SELECT COUNT(*) FROM treatment_outcomes) AS outcomes`
    );
    console.log(JSON.stringify({ insertedPatients, ...counts[0] }, null, 2));
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    await conn.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
