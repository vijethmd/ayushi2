import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { asyncHandler, requireAuth, requireRole } from "./middleware.js";
import { generateClinicalInsight } from "./ai.js";
import { query } from "./db.js";

dotenv.config({ path: new URL("../../.env", import.meta.url).pathname });

const app = express();
const port = Number(process.env.PORT || 5001);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const signToken = (user) =>
  jwt.sign(
    { id: user.user_id, name: user.full_name, role: user.role_name, email: user.email },
    process.env.JWT_SECRET || "ayushi_demo_secret",
    { expiresIn: "8h" }
  );

function isDoctorMineScope(req) {
  return req.user.role === "Doctor" && req.query.scope === "mine";
}

async function canModifyPlan(user, planId) {
  if (user.role === "Admin") return true;
  const rows = await query(
    "SELECT plan_id FROM treatment_plans WHERE plan_id = :planId AND doctor_id = :doctorId",
    { planId, doctorId: user.id }
  );
  return rows.length > 0;
}

async function canModifyPatient(user, patientId) {
  if (user.role === "Admin") return true;
  const rows = await query(
    `SELECT p.patient_id
     FROM patients p
     LEFT JOIN patient_diagnoses pd ON pd.patient_id = p.patient_id
     LEFT JOIN treatment_plans tp ON tp.diagnosis_id = pd.diagnosis_id
     WHERE p.patient_id = :patientId
       AND p.deleted_at IS NULL
       AND (p.registered_by = :doctorId OR tp.doctor_id = :doctorId)
     LIMIT 1`,
    { patientId, doctorId: user.id }
  );
  return rows.length > 0;
}

app.get("/api/health", asyncHandler(async (_req, res) => {
  await query("SELECT 1 AS ok");
  res.json({ ok: true, service: "Ayushi API" });
}));

app.post("/api/auth/request-otp", asyncHandler(async (req, res) => {
  const { email } = req.body;
  const users = await query(
    `SELECT u.user_id, u.full_name, u.email, r.role_name
     FROM users u JOIN roles r ON r.role_id = u.role_id
     WHERE u.email = :email AND u.is_active = TRUE`,
    { email }
  );

  if (!users.length) {
    return res.status(404).json({ message: "No active user found for this email" });
  }

  const otp = "123456";
  const otpHash = await bcrypt.hash(otp, 10);
  await query(
    `INSERT INTO otp_codes (user_id, otp_hash, expires_at)
     VALUES (:userId, :otpHash, DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
    { userId: users[0].user_id, otpHash }
  );

  res.json({
    message: "OTP generated. Demo OTP is 123456.",
    demoOtp: otp,
    user: { email: users[0].email, name: users[0].full_name, role: users[0].role_name }
  });
}));

app.post("/api/auth/verify-otp", asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const users = await query(
    `SELECT u.user_id, u.full_name, u.email, r.role_name
     FROM users u JOIN roles r ON r.role_id = u.role_id
     WHERE u.email = :email AND u.is_active = TRUE`,
    { email }
  );

  if (!users.length) {
    return res.status(404).json({ message: "No active user found" });
  }

  const codes = await query(
    `SELECT otp_id, otp_hash FROM otp_codes
     WHERE user_id = :userId AND consumed_at IS NULL AND expires_at > NOW()
     ORDER BY created_at DESC LIMIT 1`,
    { userId: users[0].user_id }
  );

  if (!codes.length || !(await bcrypt.compare(otp, codes[0].otp_hash))) {
    return res.status(401).json({ message: "Invalid or expired OTP" });
  }

  await query("UPDATE otp_codes SET consumed_at = NOW() WHERE otp_id = :otpId", { otpId: codes[0].otp_id });
  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name) VALUES (:userId, 'LOGIN', 'users')",
    { userId: users[0].user_id }
  );

  res.json({ token: signToken(users[0]), user: users[0] });
}));

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/dashboard", requireAuth, asyncHandler(async (req, res) => {
  const mineScope = isDoctorMineScope(req);
  const scopeParams = mineScope ? { doctorId: req.user.id } : {};
  const planWhere = mineScope ? "AND tp.doctor_id = :doctorId" : "";
  const planCondition = mineScope ? "AND tp.doctor_id = :doctorId" : "";
  const scopedPlanExpression = mineScope ? "tp.plan_id IS NOT NULL AND p.deleted_at IS NULL AND tp.doctor_id = :doctorId" : "tp.plan_id IS NOT NULL AND p.deleted_at IS NULL";
  const topMedicinePlanFilter = mineScope ? "AND tp2.doctor_id = :doctorId" : "";

  const [summary, outcomes, diseaseCategories, medicineEffectiveness, recentVisits, atRisk] = await Promise.all([
    query(`
      SELECT
        COUNT(DISTINCT p.patient_id) AS totalPatients,
        COUNT(DISTINCT tp.plan_id) AS totalPlans,
        ROUND(AVG(to2.improvement_percent), 1) AS avgImprovement,
        ROUND(AVG(v.adherence_score), 1) AS avgAdherence,
        ROUND(AVG(v.symptom_score), 1) AS avgSymptomScore
      FROM treatment_plans tp
      JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
      JOIN patients p ON p.patient_id = pd.patient_id
      LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
      LEFT JOIN visits v ON v.plan_id = tp.plan_id
      WHERE p.deleted_at IS NULL ${planWhere}
    `, scopeParams),
    query(`
      SELECT oc.category_name AS name,
             SUM(CASE WHEN to2.outcome_id IS NOT NULL AND p.deleted_at IS NULL ${planCondition} THEN 1 ELSE 0 END) AS value
      FROM outcome_categories oc
      LEFT JOIN treatment_outcomes to2 ON to2.outcome_category_id = oc.outcome_category_id
      LEFT JOIN treatment_plans tp ON tp.plan_id = to2.plan_id
      LEFT JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
      LEFT JOIN patients p ON p.patient_id = pd.patient_id
      GROUP BY oc.outcome_category_id, oc.category_name
      ORDER BY oc.outcome_category_id
    `, scopeParams),
    query(`
      SELECT
        d.disease_id,
        d.disease_name,
        d.ayurvedic_category,
        d.description,
        COUNT(DISTINCT CASE WHEN ${scopedPlanExpression} THEN pd.patient_id END) AS patientCount,
        ROUND(AVG(CASE WHEN ${scopedPlanExpression} THEN to2.improvement_percent END), 1) AS avgImprovement,
        ROUND(AVG(CASE WHEN ${scopedPlanExpression} THEN v.adherence_score END), 1) AS avgAdherence,
        SUM(CASE WHEN ${scopedPlanExpression} AND oc.category_name = 'Cured' THEN 1 ELSE 0 END) AS curedCount,
        SUM(CASE WHEN ${scopedPlanExpression} AND oc.category_name = 'Ongoing' THEN 1 ELSE 0 END) AS ongoingCount,
        SUM(CASE WHEN ${scopedPlanExpression} AND oc.category_name = 'Left Treatment' THEN 1 ELSE 0 END) AS leftCount,
        COALESCE((
          SELECT m.medicine_name
          FROM treatment_plan_medicines tpm
          JOIN medicines m ON m.medicine_id = tpm.medicine_id
          JOIN treatment_plans tp2 ON tp2.plan_id = tpm.plan_id
          JOIN patient_diagnoses pd2 ON pd2.diagnosis_id = tp2.diagnosis_id
          JOIN patients p2 ON p2.patient_id = pd2.patient_id
          WHERE pd2.disease_id = d.disease_id AND p2.deleted_at IS NULL ${topMedicinePlanFilter}
          GROUP BY m.medicine_id, m.medicine_name
          ORDER BY COUNT(*) DESC, m.medicine_name
          LIMIT 1
        ), 'Not assigned') AS topMedicine
      FROM diseases d
      LEFT JOIN patient_diagnoses pd ON pd.disease_id = d.disease_id
      LEFT JOIN patients p ON p.patient_id = pd.patient_id
      LEFT JOIN treatment_plans tp ON tp.diagnosis_id = pd.diagnosis_id
      LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
      LEFT JOIN outcome_categories oc ON oc.outcome_category_id = to2.outcome_category_id
      LEFT JOIN visits v ON v.plan_id = tp.plan_id
      GROUP BY d.disease_id, d.disease_name, d.ayurvedic_category, d.description
      ORDER BY patientCount DESC, d.disease_name
    `, scopeParams),
    query(`
      SELECT
        m.medicine_name,
        m.medicine_type,
        d.disease_name,
        COUNT(DISTINCT tp.plan_id) AS planCount,
        ROUND(AVG(to2.improvement_percent), 1) AS avgImprovement,
        ROUND(AVG(v.adherence_score), 1) AS avgAdherence
      FROM medicines m
      JOIN treatment_plan_medicines tpm ON tpm.medicine_id = m.medicine_id
      JOIN treatment_plans tp ON tp.plan_id = tpm.plan_id
      JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
      JOIN diseases d ON d.disease_id = pd.disease_id
      JOIN patients p ON p.patient_id = pd.patient_id
      LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
      LEFT JOIN visits v ON v.plan_id = tp.plan_id
      WHERE p.deleted_at IS NULL ${planWhere}
      GROUP BY m.medicine_id, m.medicine_name, m.medicine_type, d.disease_name
      ORDER BY avgImprovement DESC, planCount DESC
      LIMIT 6
    `, scopeParams),
    query(`
      SELECT p.full_name, d.disease_name, v.visit_date, v.symptom_score, v.adherence_score
      FROM visits v
      JOIN treatment_plans tp ON tp.plan_id = v.plan_id
      JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
      JOIN patients p ON p.patient_id = pd.patient_id
      JOIN diseases d ON d.disease_id = pd.disease_id
      WHERE p.deleted_at IS NULL ${planWhere}
      ORDER BY v.visit_date DESC
      LIMIT 6
    `, scopeParams),
    query(`
      SELECT p.patient_id, p.full_name, d.disease_name, MAX(v.visit_date) AS lastVisit,
             ROUND(AVG(v.adherence_score), 1) AS avgAdherence
      FROM patients p
      JOIN patient_diagnoses pd ON pd.patient_id = p.patient_id
      JOIN diseases d ON d.disease_id = pd.disease_id
      JOIN treatment_plans tp ON tp.diagnosis_id = pd.diagnosis_id
      JOIN visits v ON v.plan_id = tp.plan_id
      LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
      LEFT JOIN outcome_categories oc ON oc.outcome_category_id = to2.outcome_category_id
      WHERE p.deleted_at IS NULL AND (tp.status IN ('Active', 'Paused') OR oc.category_name = 'Left Treatment') ${planWhere}
      GROUP BY p.patient_id, p.full_name, d.disease_name
      HAVING avgAdherence < 6 OR DATEDIFF(CURDATE(), lastVisit) > 21
      ORDER BY avgAdherence ASC
      LIMIT 5
    `, scopeParams)
  ]);

  res.json({
    scope: mineScope ? "mine" : "all",
    summary: summary[0],
    outcomes,
    diseaseCategories,
    medicineEffectiveness,
    recentVisits,
    atRisk
  });
}));

app.get("/api/diseases/:id/analytics", requireAuth, asyncHandler(async (req, res) => {
  const diseaseRows = await query(
    `SELECT d.*
     FROM diseases d
     WHERE d.disease_id = :id`,
    { id: req.params.id }
  );

  if (!diseaseRows.length) {
    return res.status(404).json({ message: "Disease category not found" });
  }

  const mineScope = isDoctorMineScope(req);
  const scopeParams = { id: req.params.id, ...(mineScope ? { doctorId: req.user.id } : {}) };
  const planWhere = mineScope ? "AND tp.doctor_id = :doctorId" : "";
  const planCondition = mineScope ? "AND tp.doctor_id = :doctorId" : "";

  const [patients, outcomeBreakdown, medicineEffectiveness, visitTrend] = await Promise.all([
    query(
      `SELECT
        p.patient_id,
        p.full_name,
        p.gender,
        p.city,
        pp.dominant_dosha,
        pd.severity,
        tp.plan_id,
        tp.doctor_id,
        u.full_name AS doctor_name,
        tp.plan_name,
        tp.status,
        oc.category_name AS outcome,
        to2.improvement_percent,
        ROUND(AVG(v.symptom_score), 1) AS avgSymptomScore,
        ROUND(AVG(v.adherence_score), 1) AS avgAdherence,
        MAX(v.visit_date) AS lastVisit
       FROM patients p
       JOIN prakriti_profiles pp ON pp.patient_id = p.patient_id
       JOIN patient_diagnoses pd ON pd.patient_id = p.patient_id
       JOIN treatment_plans tp ON tp.diagnosis_id = pd.diagnosis_id
       JOIN users u ON u.user_id = tp.doctor_id
       LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
       LEFT JOIN outcome_categories oc ON oc.outcome_category_id = to2.outcome_category_id
       LEFT JOIN visits v ON v.plan_id = tp.plan_id
       WHERE pd.disease_id = :id AND p.deleted_at IS NULL ${planWhere}
       GROUP BY p.patient_id, p.full_name, p.gender, p.city, pp.dominant_dosha,
                pd.severity, tp.plan_id, tp.doctor_id, u.full_name, tp.plan_name, tp.status,
                oc.category_name, to2.improvement_percent
       ORDER BY lastVisit DESC`,
      scopeParams
    ),
    query(
      `SELECT oc.category_name AS name, SUM(CASE WHEN pd.disease_id IS NOT NULL AND p.deleted_at IS NULL ${planCondition} THEN 1 ELSE 0 END) AS value
       FROM outcome_categories oc
       LEFT JOIN treatment_outcomes to2 ON to2.outcome_category_id = oc.outcome_category_id
       LEFT JOIN treatment_plans tp ON tp.plan_id = to2.plan_id
       LEFT JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id AND pd.disease_id = :id
       LEFT JOIN patients p ON p.patient_id = pd.patient_id
       GROUP BY oc.outcome_category_id, oc.category_name
       ORDER BY oc.outcome_category_id`,
      scopeParams
    ),
    query(
      `SELECT
        m.medicine_name,
        m.medicine_type,
        COUNT(DISTINCT tp.plan_id) AS planCount,
        ROUND(AVG(to2.improvement_percent), 1) AS avgImprovement,
        ROUND(AVG(v.adherence_score), 1) AS avgAdherence
       FROM medicines m
       JOIN treatment_plan_medicines tpm ON tpm.medicine_id = m.medicine_id
       JOIN treatment_plans tp ON tp.plan_id = tpm.plan_id
       JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
       JOIN patients p ON p.patient_id = pd.patient_id
       LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
       LEFT JOIN visits v ON v.plan_id = tp.plan_id
       WHERE pd.disease_id = :id AND p.deleted_at IS NULL ${planWhere}
       GROUP BY m.medicine_id, m.medicine_name, m.medicine_type
       ORDER BY avgImprovement DESC, planCount DESC`,
      scopeParams
    ),
    query(
      `SELECT
        v.visit_date,
        ROUND(AVG(v.symptom_score), 1) AS avgSymptomScore,
        ROUND(AVG(v.adherence_score), 1) AS avgAdherence
       FROM visits v
       JOIN treatment_plans tp ON tp.plan_id = v.plan_id
       JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
       JOIN patients p ON p.patient_id = pd.patient_id
       WHERE pd.disease_id = :id AND p.deleted_at IS NULL ${planWhere}
       GROUP BY v.visit_date
       ORDER BY v.visit_date`,
      scopeParams
    )
  ]);

  const avgImprovement = patients.length
    ? Math.round(
        patients.reduce((total, patient) => total + Number(patient.improvement_percent || 0), 0) / patients.length
      )
    : 0;
  const lowAdherence = patients.filter((patient) => Number(patient.avgAdherence || 0) < 6).length;
  const bestMedicine = medicineEffectiveness[0]?.medicine_name || "No medicine data";
  const insight = `${diseaseRows[0].disease_name} has ${patients.length} tracked patient records with ${avgImprovement}% average improvement. ${bestMedicine} is currently the strongest medicine signal in this cohort. ${lowAdherence} patient(s) need adherence follow-up before the treatment conclusion becomes weak for study use.`;

  res.json({
    scope: mineScope ? "mine" : "all",
    disease: diseaseRows[0],
    patients,
    outcomeBreakdown,
    medicineEffectiveness,
    visitTrend,
    insight
  });
}));

app.get("/api/patients", requireAuth, asyncHandler(async (req, res) => {
  const search = `%${req.query.search || ""}%`;
  const patients = await query(
    `SELECT p.patient_id, p.full_name, p.gender, p.city, p.first_visit_date,
            pp.dominant_dosha, d.disease_name, tp.plan_name, tp.status,
            tp.doctor_id, u.full_name AS doctor_name,
            oc.category_name AS outcome, to2.improvement_percent
     FROM patients p
     LEFT JOIN prakriti_profiles pp ON pp.patient_id = p.patient_id
     LEFT JOIN patient_diagnoses pd ON pd.patient_id = p.patient_id
     LEFT JOIN diseases d ON d.disease_id = pd.disease_id
     LEFT JOIN treatment_plans tp ON tp.diagnosis_id = pd.diagnosis_id
     LEFT JOIN users u ON u.user_id = tp.doctor_id
     LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
     LEFT JOIN outcome_categories oc ON oc.outcome_category_id = to2.outcome_category_id
     WHERE p.deleted_at IS NULL
       AND (p.full_name LIKE :search OR d.disease_name LIKE :search OR p.city LIKE :search)
     ORDER BY p.first_visit_date DESC`,
    { search }
  );
  res.json(patients);
}));

app.get("/api/patients/:id", requireAuth, asyncHandler(async (req, res) => {
  const patientRows = await query(
    `SELECT p.*, pp.vata_score, pp.pitta_score, pp.kapha_score, pp.dominant_dosha, pp.notes AS prakriti_notes
     FROM patients p
     LEFT JOIN prakriti_profiles pp ON pp.patient_id = p.patient_id
     WHERE p.patient_id = :id AND p.deleted_at IS NULL`,
    { id: req.params.id }
  );

  if (!patientRows.length) {
    return res.status(404).json({ message: "Patient not found" });
  }

  const plans = await query(
    `SELECT tp.*, u.full_name AS doctor_name, d.disease_name, pd.severity, pd.symptoms,
            oc.category_name AS outcome, to2.improvement_percent, to2.summary
     FROM patient_diagnoses pd
     JOIN diseases d ON d.disease_id = pd.disease_id
     JOIN treatment_plans tp ON tp.diagnosis_id = pd.diagnosis_id
     JOIN users u ON u.user_id = tp.doctor_id
     LEFT JOIN treatment_outcomes to2 ON to2.plan_id = tp.plan_id
     LEFT JOIN outcome_categories oc ON oc.outcome_category_id = to2.outcome_category_id
     WHERE pd.patient_id = :id`,
    { id: req.params.id }
  );

  const visits = await query(
    `SELECT v.*
     FROM visits v
     JOIN treatment_plans tp ON tp.plan_id = v.plan_id
     JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
     WHERE pd.patient_id = :id
     ORDER BY v.visit_date DESC`,
    { id: req.params.id }
  );

  const medicines = await query(
    `SELECT tpm.plan_id, tpm.plan_medicine_id, m.medicine_name, m.medicine_type,
            tpm.dosage, tpm.frequency, tpm.duration_days, tpm.instructions
     FROM treatment_plan_medicines tpm
     JOIN medicines m ON m.medicine_id = tpm.medicine_id
     JOIN treatment_plans tp ON tp.plan_id = tpm.plan_id
     JOIN patient_diagnoses pd ON pd.diagnosis_id = tp.diagnosis_id
     WHERE pd.patient_id = :id
     ORDER BY m.medicine_name`,
    { id: req.params.id }
  );

  res.json({ patient: patientRows[0], plans, visits, medicines });
}));

app.post("/api/patients", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  const { fullName, gender, dateOfBirth, phone, city, occupation, firstVisitDate, dominantDosha } = req.body;
  const result = await query(
    `INSERT INTO patients (registered_by, full_name, gender, date_of_birth, phone, city, occupation, first_visit_date)
     VALUES (:registeredBy, :fullName, :gender, :dateOfBirth, :phone, :city, :occupation, :firstVisitDate)`,
    { registeredBy: req.user.id, fullName, gender, dateOfBirth, phone, city, occupation, firstVisitDate }
  );

  await query(
    `INSERT INTO prakriti_profiles (patient_id, vata_score, pitta_score, kapha_score, dominant_dosha, notes)
     VALUES (:patientId, 33, 34, 33, :dominantDosha, 'Initial prakriti capture from registration form')`,
    { patientId: result.insertId, dominantDosha }
  );

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'CREATE', 'patients', :entityId)",
    { userId: req.user.id, entityId: result.insertId }
  );

  res.status(201).json({ patientId: result.insertId });
}));

app.patch("/api/patients/:id", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  if (!(await canModifyPatient(req.user, req.params.id))) {
    return res.status(403).json({ message: "Only the owning doctor or admin can edit this patient" });
  }

  const { fullName, gender, dateOfBirth, phone, city, occupation, firstVisitDate, dominantDosha } = req.body;
  await query(
    `UPDATE patients
     SET full_name = :fullName,
         gender = :gender,
         date_of_birth = :dateOfBirth,
         phone = :phone,
         city = :city,
         occupation = :occupation,
         first_visit_date = :firstVisitDate
     WHERE patient_id = :patientId`,
    { fullName, gender, dateOfBirth, phone, city, occupation, firstVisitDate, patientId: req.params.id }
  );

  if (dominantDosha) {
    await query(
      "UPDATE prakriti_profiles SET dominant_dosha = :dominantDosha WHERE patient_id = :patientId",
      { dominantDosha, patientId: req.params.id }
    );
  }

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'UPDATE', 'patients', :entityId)",
    { userId: req.user.id, entityId: req.params.id }
  );

  res.json({ message: "Patient updated" });
}));

app.delete("/api/patients/:id", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  if (!(await canModifyPatient(req.user, req.params.id))) {
    return res.status(403).json({ message: "Only the owning doctor or admin can delete this patient" });
  }

  await query(
    "UPDATE patients SET deleted_at = NOW() WHERE patient_id = :patientId AND deleted_at IS NULL",
    { patientId: req.params.id }
  );

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'ARCHIVE', 'patients', :entityId)",
    { userId: req.user.id, entityId: req.params.id }
  );

  res.json({ message: "Patient archived" });
}));

app.post("/api/patients/:id/treatment-plans", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  if (!(await canModifyPatient(req.user, req.params.id))) {
    return res.status(403).json({ message: "Only the owning doctor or admin can add treatment plans for this patient" });
  }

  const {
    diseaseId,
    doctorId,
    severity,
    diagnosisDate,
    symptoms,
    planName,
    startDate,
    expectedEndDate,
    dietAdvice,
    lifestyleAdvice,
    status
  } = req.body;
  const owningDoctorId = req.user.role === "Admin" && doctorId ? doctorId : req.user.id;

  if (!diseaseId || !severity || !diagnosisDate || !symptoms || !planName || !startDate || !expectedEndDate) {
    return res.status(400).json({ message: "Disease, severity, symptoms, and treatment dates are required" });
  }

  await query(
    `INSERT INTO patient_diagnoses (patient_id, disease_id, diagnosed_by, severity, diagnosis_date, symptoms)
     VALUES (:patientId, :diseaseId, :doctorId, :severity, :diagnosisDate, :symptoms)
     ON DUPLICATE KEY UPDATE
       diagnosed_by = VALUES(diagnosed_by),
       severity = VALUES(severity),
       symptoms = VALUES(symptoms)`,
    {
      patientId: req.params.id,
      diseaseId,
      doctorId: owningDoctorId,
      severity,
      diagnosisDate,
      symptoms
    }
  );

  const diagnosisRows = await query(
    `SELECT diagnosis_id
     FROM patient_diagnoses
     WHERE patient_id = :patientId AND disease_id = :diseaseId AND diagnosis_date = :diagnosisDate
     LIMIT 1`,
    { patientId: req.params.id, diseaseId, diagnosisDate }
  );

  const result = await query(
    `INSERT INTO treatment_plans (diagnosis_id, doctor_id, plan_name, start_date, expected_end_date, diet_advice, lifestyle_advice, status)
     VALUES (:diagnosisId, :doctorId, :planName, :startDate, :expectedEndDate, :dietAdvice, :lifestyleAdvice, :status)`,
    {
      diagnosisId: diagnosisRows[0].diagnosis_id,
      doctorId: owningDoctorId,
      planName,
      startDate,
      expectedEndDate,
      dietAdvice: dietAdvice || "",
      lifestyleAdvice: lifestyleAdvice || "",
      status: status || "Active"
    }
  );

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'CREATE_PLAN', 'treatment_plans', :entityId)",
    { userId: req.user.id, entityId: result.insertId }
  );

  res.status(201).json({ planId: result.insertId });
}));

app.patch("/api/treatment-plans/:id/status", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  if (!(await canModifyPlan(req.user, req.params.id))) {
    return res.status(403).json({ message: "Only the owning doctor or admin can update this treatment plan" });
  }

  const { status, outcomeCategoryId, improvementPercent, reasonLeft, summary } = req.body;
  const allowedStatuses = ["Draft", "Active", "Completed", "Paused"];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid treatment plan status" });
  }

  await query("UPDATE treatment_plans SET status = :status WHERE plan_id = :planId", {
    status,
    planId: req.params.id
  });

  if (outcomeCategoryId) {
    await query(
      `INSERT INTO treatment_outcomes (plan_id, outcome_category_id, outcome_date, improvement_percent, reason_left, summary)
       VALUES (:planId, :outcomeCategoryId, CURDATE(), :improvementPercent, :reasonLeft, :summary)
       ON DUPLICATE KEY UPDATE
         outcome_category_id = VALUES(outcome_category_id),
         outcome_date = VALUES(outcome_date),
         improvement_percent = VALUES(improvement_percent),
         reason_left = VALUES(reason_left),
         summary = VALUES(summary)`,
      {
        planId: req.params.id,
        outcomeCategoryId,
        improvementPercent: improvementPercent || 0,
        reasonLeft: reasonLeft || null,
        summary: summary || "Outcome updated from clinical console"
      }
    );
  }

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'UPDATE_STATUS', 'treatment_plans', :entityId)",
    { userId: req.user.id, entityId: req.params.id }
  );

  res.json({ message: "Treatment status updated" });
}));

app.post("/api/treatment-plans/:id/medicines", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  if (!(await canModifyPlan(req.user, req.params.id))) {
    return res.status(403).json({ message: "Only the owning doctor or admin can add prescriptions to this plan" });
  }

  const { medicineId, dosage, frequency, durationDays, instructions } = req.body;
  await query(
    `INSERT INTO treatment_plan_medicines (plan_id, medicine_id, dosage, frequency, duration_days, instructions)
     VALUES (:planId, :medicineId, :dosage, :frequency, :durationDays, :instructions)
     ON DUPLICATE KEY UPDATE
       dosage = VALUES(dosage),
       frequency = VALUES(frequency),
       duration_days = VALUES(duration_days),
       instructions = VALUES(instructions)`,
    {
      planId: req.params.id,
      medicineId,
      dosage,
      frequency,
      durationDays,
      instructions
    }
  );

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'ADD_PRESCRIPTION', 'treatment_plans', :entityId)",
    { userId: req.user.id, entityId: req.params.id }
  );

  res.status(201).json({ message: "Prescription saved" });
}));

app.delete("/api/treatment-plan-medicines/:id", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  const rows = await query(
    "SELECT plan_id FROM treatment_plan_medicines WHERE plan_medicine_id = :id",
    { id: req.params.id }
  );

  if (!rows.length) {
    return res.status(404).json({ message: "Prescription not found" });
  }

  if (!(await canModifyPlan(req.user, rows[0].plan_id))) {
    return res.status(403).json({ message: "Only the owning doctor or admin can delete this prescription" });
  }

  await query("DELETE FROM treatment_plan_medicines WHERE plan_medicine_id = :id", { id: req.params.id });
  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'DELETE_PRESCRIPTION', 'treatment_plan_medicines', :entityId)",
    { userId: req.user.id, entityId: req.params.id }
  );

  res.json({ message: "Prescription deleted" });
}));

app.post("/api/diseases", requireAuth, requireRole("Admin"), asyncHandler(async (req, res) => {
  const { diseaseName, ayurvedicCategory, description } = req.body;
  const result = await query(
    `INSERT INTO diseases (disease_name, ayurvedic_category, description)
     VALUES (:diseaseName, :ayurvedicCategory, :description)`,
    { diseaseName, ayurvedicCategory, description }
  );

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'CREATE', 'diseases', :entityId)",
    { userId: req.user.id, entityId: result.insertId }
  );

  res.status(201).json({ diseaseId: result.insertId });
}));

app.patch("/api/diseases/:id", requireAuth, requireRole("Admin"), asyncHandler(async (req, res) => {
  const { diseaseName, ayurvedicCategory, description } = req.body;
  await query(
    `UPDATE diseases
     SET disease_name = :diseaseName,
         ayurvedic_category = :ayurvedicCategory,
         description = :description
     WHERE disease_id = :diseaseId`,
    { diseaseName, ayurvedicCategory, description, diseaseId: req.params.id }
  );

  await query(
    "INSERT INTO audit_logs (user_id, action, entity_name, entity_id) VALUES (:userId, 'UPDATE', 'diseases', :entityId)",
    { userId: req.user.id, entityId: req.params.id }
  );

  res.json({ message: "Disease updated" });
}));

app.get("/api/master-data", requireAuth, asyncHandler(async (_req, res) => {
  const [diseases, medicines, outcomes, doctors] = await Promise.all([
    query("SELECT * FROM diseases ORDER BY disease_name"),
    query("SELECT * FROM medicines ORDER BY medicine_name"),
    query("SELECT * FROM outcome_categories ORDER BY outcome_category_id"),
    query(`
      SELECT u.user_id, u.full_name
      FROM users u JOIN roles r ON r.role_id = u.role_id
      WHERE r.role_name = 'Doctor'
      ORDER BY u.full_name
    `)
  ]);

  res.json({ diseases, medicines, outcomes, doctors });
}));

app.post("/api/insights/generate", requireAuth, requireRole("Admin", "Doctor"), asyncHandler(async (req, res) => {
  const analytics = await query(`
    SELECT oc.category_name, COUNT(*) AS cases,
           ROUND(AVG(to2.improvement_percent), 1) AS avgImprovement,
           ROUND(AVG(v.adherence_score), 1) AS avgAdherence
    FROM treatment_outcomes to2
    JOIN outcome_categories oc ON oc.outcome_category_id = to2.outcome_category_id
    JOIN treatment_plans tp ON tp.plan_id = to2.plan_id
    LEFT JOIN visits v ON v.plan_id = tp.plan_id
    GROUP BY oc.category_name
  `);

  const insight = await generateClinicalInsight(analytics);
  await query(
    `INSERT INTO ai_insights (generated_by, insight_scope, prompt, insight_text)
     VALUES (:userId, 'Dashboard', :prompt, :insight)`,
    { userId: req.user.id, prompt: "Analyze dashboard treatment pattern analytics", insight }
  );

  res.json({ insight, analytics });
}));

app.get("/api/insights/latest", requireAuth, asyncHandler(async (_req, res) => {
  const insights = await query(`
    SELECT ai.*, u.full_name AS generated_by_name
    FROM ai_insights ai
    JOIN users u ON u.user_id = ai.generated_by
    ORDER BY ai.created_at DESC
    LIMIT 5
  `);
  res.json(insights);
}));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: "Ayushi API error",
    detail: error.message
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Ayushi API running on http://localhost:${port}`);
});
