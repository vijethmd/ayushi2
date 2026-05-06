import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  Brain,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  LogOut,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UsersRound
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const emptyPatient = {
  fullName: "",
  gender: "Female",
  dateOfBirth: "1998-01-01",
  phone: "",
  city: "",
  occupation: "",
  firstVisitDate: new Date().toISOString().slice(0, 10),
  dominantDosha: "Vata"
};

function api(path, token, options = {}) {
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  }).then(async (response) => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }
    return data;
  });
}

function dateInput(value) {
  return value ? String(value).slice(0, 10) : "";
}

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <section className={`stat ${tone}`}>
      <Icon size={22} />
      <div>
        <span>{label}</span>
        <strong>{value ?? "-"}</strong>
      </div>
    </section>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@ayushi.test");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("email");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestOtp(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const data = await api("/auth/request-otp", null, {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setStep("otp");
      setOtp(data.demoOtp || "");
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const data = await api("/auth/verify-otp", null, {
        method: "POST",
        body: JSON.stringify({ email, otp })
      });
      onLogin(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-visual">
        <div className="brand-mark">
          <HeartPulse size={34} />
        </div>
        <h1>Ayushi</h1>
        <p>Ayurvedic patient data management, outcome tracking, and AI-assisted clinical insights.</p>
        <div className="login-proof">
          <span><ShieldCheck size={18} /> OTP authentication</span>
          <span><ClipboardList size={18} /> Normalized MySQL records</span>
          <span><Brain size={18} /> Gemini pattern analysis</span>
        </div>
      </section>

      <form className="login-panel" onSubmit={step === "email" ? requestOtp : verifyOtp}>
        <span className="eyebrow">Clinic console</span>
        <h2>{step === "email" ? "Sign in with OTP" : "Verify OTP"}</h2>
        <label>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </label>
        {step === "otp" && (
          <label>
            OTP
            <input value={otp} onChange={(event) => setOtp(event.target.value)} inputMode="numeric" required />
          </label>
        )}
        {message && <p className="form-message">{message}</p>}
        <button className="primary-btn" disabled={loading}>
          {loading ? "Please wait..." : step === "email" ? "Send OTP" : "Enter Dashboard"}
        </button>
        <p className="hint">Seed users: admin@ayushi.test, meera@ayushi.test, arjun@ayushi.test</p>
      </form>
    </main>
  );
}

function Dashboard({ token, user, onOpenDisease }) {
  const [data, setData] = useState(null);
  const [dashboardScope, setDashboardScope] = useState(user?.role === "Doctor" ? "mine" : "all");
  const [insights, setInsights] = useState([]);
  const [generatedInsight, setGeneratedInsight] = useState("");
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    if (user?.role === "Doctor") {
      setDashboardScope("mine");
    }
  }, [user?.role]);

  useEffect(() => {
    setData(null);
    api(`/dashboard?scope=${dashboardScope}`, token).then(setData).catch(console.error);
    api("/insights/latest", token).then(setInsights).catch(console.error);
  }, [token, dashboardScope]);

  async function generateInsight() {
    setLoadingInsight(true);
    try {
      const result = await api("/insights/generate", token, { method: "POST" });
      setGeneratedInsight(result.insight);
      const latest = await api("/insights/latest", token);
      setInsights(latest);
    } catch (error) {
      setGeneratedInsight(error.message);
    } finally {
      setLoadingInsight(false);
    }
  }

  if (!data) {
    return <section className="loading">Loading clinical dashboard...</section>;
  }

  const curedRate = data.summary.totalPlans
    ? Math.round((Number(data.outcomes.find((item) => item.name === "Cured")?.value || 0) / Number(data.summary.totalPlans)) * 100)
    : 0;

  return (
    <div className="research-dashboard">
      <section className="ai-hero">
        <div>
          <span className="eyebrow">{data.scope === "mine" ? "My patient dashboard" : "Clinic-wide dashboard"}</span>
          <h2>Medicine Effectiveness & Dropout Signals</h2>
          <p>{generatedInsight || insights[0]?.insight_text || "Generate an insight to summarize medicine effectiveness, adherence patterns, and disease-wise outcomes."}</p>
          {loadingInsight && <span className="hint">Analyzing treatment patterns...</span>}
        </div>
        <div className="hero-actions">
          {user?.role === "Doctor" && (
            <div className="segmented">
              <button className={dashboardScope === "mine" ? "active" : ""} onClick={() => setDashboardScope("mine")}>My Patients</button>
              <button className={dashboardScope === "all" ? "active" : ""} onClick={() => setDashboardScope("all")}>All Clinic</button>
            </div>
          )}
          <button className="primary-action" onClick={generateInsight}>
            <Sparkles size={18} /> Generate Insight
          </button>
        </div>
      </section>

      <div className="dashboard-grid">
      <StatCard icon={UsersRound} label="Patients" value={data.summary.totalPatients} tone="green" />
      <StatCard icon={ClipboardList} label="Plans" value={data.summary.totalPlans} tone="blue" />
      <StatCard icon={CheckCircle2} label="Cured rate" value={`${curedRate}%`} tone="gold" />
      <StatCard icon={Activity} label="Avg improvement" value={`${data.summary.avgImprovement || 0}%`} tone="rose" />
      </div>

      <section className="disease-board">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Disease cohorts</span>
            <h2>Click a Category to View Patient Records</h2>
          </div>
        </div>
        <div className="disease-card-grid">
          {data.diseaseCategories.map((disease) => (
            <button
              className="disease-card"
              key={disease.disease_id}
              onClick={() => onOpenDisease(disease.disease_id, data.scope)}
            >
              <div>
                <span className="eyebrow">{disease.ayurvedic_category}</span>
                <h3>{disease.disease_name}</h3>
                <p>{disease.description}</p>
              </div>
              <div className="disease-metrics">
                <span><b>{disease.patientCount}</b> patients</span>
                <span><b>{disease.avgImprovement || 0}%</b> improvement</span>
                <span><b>{disease.leftCount || 0}</b> left</span>
              </div>
              <small>Top medicine: {disease.topMedicine}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function DiseasePage({ token, diseaseId, scope, onBack }) {
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    setDetail(null);
    api(`/diseases/${diseaseId}/analytics?scope=${scope || "all"}`, token).then(setDetail).catch(console.error);
  }, [diseaseId, scope, token]);

  if (!detail) {
    return <section className="loading">Loading disease cohort...</section>;
  }

  return (
    <div className="disease-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Disease Dashboard
      </button>

      <section className="disease-page-hero">
        <div>
          <span className="eyebrow">{detail.scope === "mine" ? "My patients only" : detail.disease.ayurvedic_category}</span>
          <h2>{detail.disease.disease_name} Cohort</h2>
          <p>{detail.disease.description}</p>
        </div>
        <div className="disease-page-stats">
          <span><b>{detail.patients.length}</b> patients</span>
          <span><b>{detail.medicineEffectiveness.length}</b> medicine signals</span>
          <span><b>{detail.visitTrend.length}</b> visit dates</span>
        </div>
      </section>

      <section className="cohort-detail">
        <div className="cohort-main">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Patient records</span>
                <h2>Clinical Records in This Category</h2>
              </div>
              <UsersRound size={21} />
            </div>
            <div className="cohort-patient-list">
              {detail.patients.length ? detail.patients.map((patient) => (
                <article key={patient.patient_id}>
                  <div>
                    <strong>{patient.full_name}</strong>
                    <span>{patient.city} · {patient.dominant_dosha} · {patient.severity}</span>
                    <small>{patient.plan_name}</small>
                  </div>
                  <div className="patient-score-stack">
                    <em className={`pill ${patient.outcome?.toLowerCase().replaceAll(" ", "-") || "ongoing"}`}>
                      {patient.outcome || patient.status}
                    </em>
                    <b>{patient.improvement_percent || 0}%</b>
                  </div>
                </article>
              )) : <p className="empty">No patient records yet for this disease category.</p>}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Medicine analytics</span>
                <h2>Effectiveness Signals</h2>
              </div>
            </div>
            <div className="medicine-table">
              {detail.medicineEffectiveness.length ? detail.medicineEffectiveness.map((medicine) => (
                <article key={medicine.medicine_name}>
                  <div>
                    <strong>{medicine.medicine_name}</strong>
                    <span>{medicine.medicine_type} · {medicine.planCount} plan(s)</span>
                  </div>
                  <div className="effectiveness-meter">
                    <div style={{ width: `${Math.max(8, medicine.avgImprovement || 0)}%` }} />
                  </div>
                  <b>{medicine.avgImprovement || 0}%</b>
                </article>
              )) : <p className="empty">Medicine effectiveness appears after treatment plans are added.</p>}
            </div>
          </section>
        </div>

        <aside className="cohort-side">
          <section className="panel insight-card">
            <Brain size={24} />
            <span className="eyebrow">AI cohort insight</span>
            <p>{detail.insight}</p>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Treatment conclusion</span>
                <h2>Outcomes</h2>
              </div>
            </div>
            <div className="bars">
              {detail.outcomeBreakdown.map((item) => (
                <div className="bar-row" key={item.name}>
                  <span>{item.name}</span>
                  <div className="bar-track">
                    <div style={{ width: `${Math.max(10, Number(item.value || 0) * 28)}%` }} />
                  </div>
                  <strong>{item.value || 0}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Visit trend</span>
                <h2>Symptoms & Adherence</h2>
              </div>
              <CalendarClock size={20} />
            </div>
            <div className="timeline">
              {detail.visitTrend.length ? detail.visitTrend.map((visit) => (
                <article key={visit.visit_date}>
                  <span>{visit.visit_date}</span>
                  <strong>Symptom {visit.avgSymptomScore}/10</strong>
                  <p>Adherence {visit.avgAdherence}/10</p>
                </article>
              )) : <p className="empty">Visit trends appear after follow-ups are recorded.</p>}
            </div>
          </section>
        </aside>
      </section>
    </div>
  );
}

function Patients({ token, user }) {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [patientEdit, setPatientEdit] = useState(null);
  const [masterData, setMasterData] = useState({ diseases: [], medicines: [], outcomes: [], doctors: [] });
  const [planEdits, setPlanEdits] = useState({});
  const [prescriptionForms, setPrescriptionForms] = useState({});
  const [newPlanForm, setNewPlanForm] = useState({
    diseaseId: "",
    doctorId: "",
    severity: "Moderate",
    diagnosisDate: new Date().toISOString().slice(0, 10),
    symptoms: "",
    planName: "",
    startDate: new Date().toISOString().slice(0, 10),
    expectedEndDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    dietAdvice: "",
    lifestyleAdvice: "",
    status: "Active"
  });
  const [form, setForm] = useState(emptyPatient);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api("/master-data", token).then(setMasterData).catch(console.error);
  }, [token]);

  useEffect(() => {
    setNewPlanForm((current) => ({
      ...current,
      diseaseId: current.diseaseId || masterData.diseases[0]?.disease_id || "",
      doctorId: current.doctorId || masterData.doctors[0]?.user_id || ""
    }));
  }, [masterData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api(`/patients?search=${encodeURIComponent(search)}`, token).then(setPatients).catch(console.error);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, token, message]);

  async function openPatient(patientId) {
    const detail = await api(`/patients/${patientId}`, token);
    setSelected(detail);
    setPatientEdit({
      fullName: detail.patient.full_name,
      gender: detail.patient.gender,
      dateOfBirth: dateInput(detail.patient.date_of_birth),
      phone: detail.patient.phone || "",
      city: detail.patient.city || "",
      occupation: detail.patient.occupation || "",
      firstVisitDate: dateInput(detail.patient.first_visit_date),
      dominantDosha: detail.patient.dominant_dosha || "Vata"
    });
    setPlanEdits(Object.fromEntries(detail.plans.map((plan) => [
      plan.plan_id,
      {
        status: plan.status,
        outcomeCategoryId: masterData.outcomes.find((outcome) => outcome.category_name === plan.outcome)?.outcome_category_id || "",
        improvementPercent: plan.improvement_percent || 0,
        summary: plan.summary || ""
      }
    ])));
    setPrescriptionForms(Object.fromEntries(detail.plans.map((plan) => [
      plan.plan_id,
      {
        medicineId: masterData.medicines[0]?.medicine_id || "",
        dosage: "",
        frequency: "Twice daily",
        durationDays: 30,
        instructions: ""
      }
    ])));
  }

  async function refreshSelected() {
    if (!selected?.patient?.patient_id) return;
    await openPatient(selected.patient.patient_id);
  }

  async function createPatient(event) {
    event.preventDefault();
    setMessage("");
    try {
      await api("/patients", token, {
        method: "POST",
        body: JSON.stringify(form)
      });
      setForm(emptyPatient);
      setMessage("Patient registered successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function savePatientEdit(event) {
    event.preventDefault();
    setMessage("");
    try {
      await api(`/patients/${selected.patient.patient_id}`, token, {
        method: "PATCH",
        body: JSON.stringify(patientEdit)
      });
      setMessage("Patient updated successfully.");
      await refreshSelected();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function savePlanStatus(planId) {
    setMessage("");
    try {
      await api(`/treatment-plans/${planId}/status`, token, {
        method: "PATCH",
        body: JSON.stringify(planEdits[planId])
      });
      setMessage("Treatment status updated.");
      await refreshSelected();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function savePrescription(planId) {
    setMessage("");
    try {
      await api(`/treatment-plans/${planId}/medicines`, token, {
        method: "POST",
        body: JSON.stringify(prescriptionForms[planId])
      });
      setMessage("Prescription saved.");
      await refreshSelected();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deletePrescription(planMedicineId) {
    setMessage("");
    try {
      await api(`/treatment-plan-medicines/${planMedicineId}`, token, { method: "DELETE" });
      setMessage("Prescription deleted.");
      await refreshSelected();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function addTreatmentPlan(event) {
    event.preventDefault();
    setMessage("");
    try {
      await api(`/patients/${selected.patient.patient_id}/treatment-plans`, token, {
        method: "POST",
        body: JSON.stringify(newPlanForm)
      });
      setMessage("Treatment plan added.");
      setNewPlanForm({
        ...newPlanForm,
        symptoms: "",
        planName: "",
        dietAdvice: "",
        lifestyleAdvice: ""
      });
      await refreshSelected();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function archivePatient() {
    setMessage("");
    try {
      await api(`/patients/${selected.patient.patient_id}`, token, { method: "DELETE" });
      setSelected(null);
      setPatientEdit(null);
      setMessage("Patient archived.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  const canEditSelectedPatient = selected && patientEdit && (
    user?.role === "Admin" ||
    selected.patient.registered_by === user?.id ||
    selected.plans.some((plan) => plan.doctor_id === user?.id)
  );

  return (
    <div className="patient-layout">
      <section className="panel patient-list-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Registry</span>
            <h2>Patient Records</h2>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, disease, city" />
          </div>
        </div>
        <div className="patient-list">
          {patients.map((patient) => (
            <button key={`${patient.patient_id}-${patient.disease_name}`} onClick={() => openPatient(patient.patient_id)}>
              <div>
                <strong>{patient.full_name}</strong>
                <span>{patient.disease_name || "No diagnosis"} · {patient.dominant_dosha || "Prakriti pending"}</span>
                <small>{patient.doctor_name ? `Doctor: ${patient.doctor_name}` : "Doctor not assigned"}</small>
              </div>
              <em className={`pill ${patient.outcome?.toLowerCase().replaceAll(" ", "-") || "ongoing"}`}>
                {patient.outcome || patient.status || "New"}
              </em>
            </button>
          ))}
        </div>
      </section>

      <section className="panel detail-panel">
        {selected ? (
          <>
            <span className="eyebrow">Patient detail</span>
            <h2>{selected.patient.full_name}</h2>
            <div className="detail-grid">
              <span>Gender <b>{selected.patient.gender}</b></span>
              <span>City <b>{selected.patient.city}</b></span>
              <span>Dosha <b>{selected.patient.dominant_dosha}</b></span>
              <span>First visit <b>{dateInput(selected.patient.first_visit_date)}</b></span>
            </div>
            {message && <p className="form-message">{message}</p>}
            {canEditSelectedPatient && (
              <form className="edit-panel" onSubmit={savePatientEdit}>
                <h3>Edit Patient</h3>
                <input value={patientEdit.fullName} onChange={(event) => setPatientEdit({ ...patientEdit, fullName: event.target.value })} />
                <div className="two-col">
                  <select value={patientEdit.gender} onChange={(event) => setPatientEdit({ ...patientEdit, gender: event.target.value })}>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                  <select value={patientEdit.dominantDosha} onChange={(event) => setPatientEdit({ ...patientEdit, dominantDosha: event.target.value })}>
                    <option>Vata</option>
                    <option>Pitta</option>
                    <option>Kapha</option>
                    <option>Vata-Pitta</option>
                    <option>Pitta-Kapha</option>
                    <option>Vata-Kapha</option>
                    <option>Tridosha</option>
                  </select>
                </div>
                <div className="two-col">
                  <input type="date" value={patientEdit.dateOfBirth} onChange={(event) => setPatientEdit({ ...patientEdit, dateOfBirth: event.target.value })} />
                  <input type="date" value={patientEdit.firstVisitDate} onChange={(event) => setPatientEdit({ ...patientEdit, firstVisitDate: event.target.value })} />
                </div>
                <div className="two-col">
                  <input value={patientEdit.phone} onChange={(event) => setPatientEdit({ ...patientEdit, phone: event.target.value })} placeholder="Phone" />
                  <input value={patientEdit.city} onChange={(event) => setPatientEdit({ ...patientEdit, city: event.target.value })} placeholder="City" />
                </div>
                <input value={patientEdit.occupation} onChange={(event) => setPatientEdit({ ...patientEdit, occupation: event.target.value })} placeholder="Occupation" />
                <div className="two-col">
                  <button className="primary-btn">Update Patient</button>
                  <button className="danger-btn" type="button" onClick={archivePatient}>Archive Patient</button>
                </div>
              </form>
            )}
            {canEditSelectedPatient && (
              <form className="edit-panel" onSubmit={addTreatmentPlan}>
                <h3>Add Diagnosis & Treatment Plan</h3>
                <div className="two-col">
                  <select value={newPlanForm.diseaseId} onChange={(event) => setNewPlanForm({ ...newPlanForm, diseaseId: event.target.value })} required>
                    <option value="">Select disease</option>
                    {masterData.diseases.map((disease) => (
                      <option value={disease.disease_id} key={disease.disease_id}>{disease.disease_name}</option>
                    ))}
                  </select>
                  <select value={newPlanForm.severity} onChange={(event) => setNewPlanForm({ ...newPlanForm, severity: event.target.value })}>
                    <option>Mild</option>
                    <option>Moderate</option>
                    <option>Severe</option>
                  </select>
                </div>
                {user?.role === "Admin" && (
                  <select value={newPlanForm.doctorId} onChange={(event) => setNewPlanForm({ ...newPlanForm, doctorId: event.target.value })}>
                    {masterData.doctors.map((doctor) => (
                      <option value={doctor.user_id} key={doctor.user_id}>{doctor.full_name}</option>
                    ))}
                  </select>
                )}
                <div className="two-col">
                  <input type="date" value={newPlanForm.diagnosisDate} onChange={(event) => setNewPlanForm({ ...newPlanForm, diagnosisDate: event.target.value })} />
                  <select value={newPlanForm.status} onChange={(event) => setNewPlanForm({ ...newPlanForm, status: event.target.value })}>
                    <option>Draft</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Paused</option>
                  </select>
                </div>
                <input value={newPlanForm.symptoms} onChange={(event) => setNewPlanForm({ ...newPlanForm, symptoms: event.target.value })} placeholder="Symptoms" required />
                <input value={newPlanForm.planName} onChange={(event) => setNewPlanForm({ ...newPlanForm, planName: event.target.value })} placeholder="Plan name" required />
                <div className="two-col">
                  <input type="date" value={newPlanForm.startDate} onChange={(event) => setNewPlanForm({ ...newPlanForm, startDate: event.target.value })} />
                  <input type="date" value={newPlanForm.expectedEndDate} onChange={(event) => setNewPlanForm({ ...newPlanForm, expectedEndDate: event.target.value })} />
                </div>
                <input value={newPlanForm.dietAdvice} onChange={(event) => setNewPlanForm({ ...newPlanForm, dietAdvice: event.target.value })} placeholder="Diet advice" />
                <input value={newPlanForm.lifestyleAdvice} onChange={(event) => setNewPlanForm({ ...newPlanForm, lifestyleAdvice: event.target.value })} placeholder="Lifestyle advice" />
                <button className="primary-btn">Add Treatment Plan</button>
              </form>
            )}
            <h3>Treatment Plans</h3>
            {selected.plans.map((plan) => {
              const canEditPlan = user?.role === "Admin" || plan.doctor_id === user?.id;
              const planMedicines = selected.medicines.filter((medicine) => medicine.plan_id === plan.plan_id);
              const planEdit = planEdits[plan.plan_id] || {};
              const prescription = prescriptionForms[plan.plan_id] || {};
              return (
                <article className="plan-card" key={plan.plan_id}>
                  <strong>{plan.plan_name}</strong>
                  <span>{plan.disease_name} · {plan.severity} · {plan.status} · Dr. {plan.doctor_name}</span>
                  <p>{plan.summary || plan.symptoms}</p>
                  <div className="medicine-chip-list">
                    {planMedicines.map((medicine) => (
                      <span key={medicine.plan_medicine_id}>
                        {medicine.medicine_name}: {medicine.dosage}, {medicine.frequency}
                        {canEditPlan && (
                          <button type="button" onClick={() => deletePrescription(medicine.plan_medicine_id)}>Delete</button>
                        )}
                      </span>
                    ))}
                  </div>
                  {canEditPlan && (
                    <div className="clinical-actions">
                      <div className="action-box">
                        <h4>Status & Outcome</h4>
                        <div className="two-col">
                          <select value={planEdit.status || plan.status} onChange={(event) => setPlanEdits({ ...planEdits, [plan.plan_id]: { ...planEdit, status: event.target.value } })}>
                            <option>Draft</option>
                            <option>Active</option>
                            <option>Completed</option>
                            <option>Paused</option>
                          </select>
                          <select value={planEdit.outcomeCategoryId || ""} onChange={(event) => setPlanEdits({ ...planEdits, [plan.plan_id]: { ...planEdit, outcomeCategoryId: event.target.value } })}>
                            <option value="">No outcome change</option>
                            {masterData.outcomes.map((outcome) => (
                              <option value={outcome.outcome_category_id} key={outcome.outcome_category_id}>{outcome.category_name}</option>
                            ))}
                          </select>
                        </div>
                        <input type="number" min="0" max="100" value={planEdit.improvementPercent || 0} onChange={(event) => setPlanEdits({ ...planEdits, [plan.plan_id]: { ...planEdit, improvementPercent: Number(event.target.value) } })} placeholder="Improvement %" />
                        <input value={planEdit.summary || ""} onChange={(event) => setPlanEdits({ ...planEdits, [plan.plan_id]: { ...planEdit, summary: event.target.value } })} placeholder="Outcome summary" />
                        <button className="secondary-btn" type="button" onClick={() => savePlanStatus(plan.plan_id)}>Update Status</button>
                      </div>
                      <div className="action-box">
                        <h4>Add Prescription</h4>
                        <select value={prescription.medicineId || ""} onChange={(event) => setPrescriptionForms({ ...prescriptionForms, [plan.plan_id]: { ...prescription, medicineId: event.target.value } })}>
                          <option value="">Select medicine</option>
                          {masterData.medicines.map((medicine) => (
                            <option value={medicine.medicine_id} key={medicine.medicine_id}>{medicine.medicine_name}</option>
                          ))}
                        </select>
                        <div className="two-col">
                          <input value={prescription.dosage || ""} onChange={(event) => setPrescriptionForms({ ...prescriptionForms, [plan.plan_id]: { ...prescription, dosage: event.target.value } })} placeholder="Dosage" />
                          <input value={prescription.frequency || ""} onChange={(event) => setPrescriptionForms({ ...prescriptionForms, [plan.plan_id]: { ...prescription, frequency: event.target.value } })} placeholder="Frequency" />
                        </div>
                        <input type="number" min="1" value={prescription.durationDays || 30} onChange={(event) => setPrescriptionForms({ ...prescriptionForms, [plan.plan_id]: { ...prescription, durationDays: Number(event.target.value) } })} placeholder="Duration days" />
                        <input value={prescription.instructions || ""} onChange={(event) => setPrescriptionForms({ ...prescriptionForms, [plan.plan_id]: { ...prescription, instructions: event.target.value } })} placeholder="Instructions" />
                        <button className="secondary-btn" type="button" onClick={() => savePrescription(plan.plan_id)}>Save Prescription</button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
            <h3>Visits</h3>
            <div className="visit-strip">
              {selected.visits.map((visit) => (
                <span key={visit.visit_id}>{visit.visit_date}: symptom {visit.symptom_score}, adherence {visit.adherence_score}</span>
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <UsersRound size={42} />
            <h2>Select a patient</h2>
            <p>Open a record to explain the patient, diagnosis, plan, visit, and outcome relationship.</p>
          </div>
        )}
      </section>

      <form className="panel patient-form" onSubmit={createPatient}>
        <div className="panel-heading">
          <div>
            <span className="eyebrow">New intake</span>
            <h2>Register Patient</h2>
          </div>
          <UserPlus size={20} />
        </div>
        <input placeholder="Full name" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required />
        <div className="two-col">
          <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
            <option>Female</option>
            <option>Male</option>
            <option>Other</option>
          </select>
          <select value={form.dominantDosha} onChange={(event) => setForm({ ...form, dominantDosha: event.target.value })}>
            <option>Vata</option>
            <option>Pitta</option>
            <option>Kapha</option>
            <option>Vata-Pitta</option>
            <option>Pitta-Kapha</option>
            <option>Vata-Kapha</option>
            <option>Tridosha</option>
          </select>
        </div>
        <div className="two-col">
          <input type="date" value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} />
          <input type="date" value={form.firstVisitDate} onChange={(event) => setForm({ ...form, firstVisitDate: event.target.value })} />
        </div>
        <input placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        <input placeholder="City" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
        <input placeholder="Occupation" value={form.occupation} onChange={(event) => setForm({ ...form, occupation: event.target.value })} />
        {message && <p className="form-message">{message}</p>}
        <button className="primary-btn">Save Patient</button>
      </form>
    </div>
  );
}

function Explainability() {
  return (
    <section className="explain-grid">
      <article className="panel">
        <span className="eyebrow">Interview story</span>
        <h2>Problem Solved</h2>
        <p>Ayurveda clinics often lose research value when patients discontinue treatment midway. Ayushi records the full path from intake to diagnosis, treatment plan, visits, adherence, and final outcome.</p>
      </article>
      <article className="panel">
        <span className="eyebrow">Database design</span>
        <h2>Normalization</h2>
        <p>Diseases, medicines, roles, outcomes, users, and patients are separate tables. Treatment plans connect diagnoses to doctors, and a junction table connects many medicines to many plans.</p>
      </article>
      <article className="panel">
        <span className="eyebrow">Security</span>
        <h2>Access Control</h2>
        <p>Login uses OTP verification and JWT sessions. Role middleware protects clinical actions so Admin and Doctor privileges stay explicit in the backend.</p>
      </article>
      <article className="panel">
        <span className="eyebrow">AI value</span>
        <h2>Gemini Insights</h2>
        <p>The AI route summarizes outcome, adherence, and dropout patterns. Without an API key it returns a demo insight, so the project remains presentable anywhere.</p>
      </article>
    </section>
  );
}

function AdminPanel({ token }) {
  const [masterData, setMasterData] = useState({ diseases: [] });
  const [selectedDisease, setSelectedDisease] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    diseaseName: "",
    ayurvedicCategory: "",
    description: ""
  });

  async function loadMasterData() {
    const data = await api("/master-data", token);
    setMasterData(data);
  }

  useEffect(() => {
    loadMasterData().catch(console.error);
  }, [token]);

  function editDisease(disease) {
    setSelectedDisease(disease);
    setForm({
      diseaseName: disease.disease_name,
      ayurvedicCategory: disease.ayurvedic_category,
      description: disease.description || ""
    });
  }

  function newDisease() {
    setSelectedDisease(null);
    setForm({ diseaseName: "", ayurvedicCategory: "", description: "" });
  }

  async function saveDisease(event) {
    event.preventDefault();
    setMessage("");
    try {
      await api(selectedDisease ? `/diseases/${selectedDisease.disease_id}` : "/diseases", token, {
        method: selectedDisease ? "PATCH" : "POST",
        body: JSON.stringify(form)
      });
      setMessage(selectedDisease ? "Disease updated." : "Disease created.");
      newDisease();
      await loadMasterData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="admin-layout">
      <div className="panel admin-list">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Admin master data</span>
            <h2>Disease Categories</h2>
          </div>
          <button className="secondary-btn" onClick={newDisease}>New Disease</button>
        </div>
        <div className="disease-admin-list">
          {masterData.diseases.map((disease) => (
            <button key={disease.disease_id} onClick={() => editDisease(disease)}>
              <strong>{disease.disease_name}</strong>
              <span>{disease.ayurvedic_category}</span>
            </button>
          ))}
        </div>
      </div>

      <form className="panel admin-editor" onSubmit={saveDisease}>
        <span className="eyebrow">{selectedDisease ? "Edit disease" : "Create disease"}</span>
        <h2>{selectedDisease ? selectedDisease.disease_name : "New Disease Category"}</h2>
        <input value={form.diseaseName} onChange={(event) => setForm({ ...form, diseaseName: event.target.value })} placeholder="Disease name" required />
        <input value={form.ayurvedicCategory} onChange={(event) => setForm({ ...form, ayurvedicCategory: event.target.value })} placeholder="Ayurvedic category" required />
        <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" required />
        {message && <p className="form-message">{message}</p>}
        <button className="primary-btn">{selectedDisease ? "Update Disease" : "Create Disease"}</button>
      </form>
    </section>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("ayushi_token"));
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeDiseaseId, setActiveDiseaseId] = useState(null);
  const [activeDiseaseScope, setActiveDiseaseScope] = useState("all");

  useEffect(() => {
    if (!token) return;
    api("/me", token)
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("ayushi_token");
        setToken(null);
      });
  }, [token]);

  function handleLogin(data) {
    localStorage.setItem("ayushi_token", data.token);
    setToken(data.token);
    setUser({
      id: data.user.user_id,
      name: data.user.full_name,
      role: data.user.role_name,
      email: data.user.email
    });
  }

  function logout() {
    localStorage.removeItem("ayushi_token");
    setToken(null);
    setUser(null);
    setActiveDiseaseId(null);
    setActiveDiseaseScope("all");
  }

  function openDisease(diseaseId, scope = "all") {
    setActiveDiseaseId(diseaseId);
    setActiveDiseaseScope(scope);
    setActiveTab("disease");
  }

  function openTab(tab) {
    setActiveDiseaseId(null);
    setActiveDiseaseScope("all");
    setActiveTab(tab);
  }

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="app-logo">
          <HeartPulse size={28} />
          <div>
            <strong>Ayushi</strong>
            <span>Ayurvedic EMR</span>
          </div>
        </div>
        <nav>
          <button className={activeTab === "dashboard" || activeTab === "disease" ? "active" : ""} onClick={() => openTab("dashboard")}>
            <Activity size={18} /> Dashboard
          </button>
          <button className={activeTab === "patients" ? "active" : ""} onClick={() => openTab("patients")}>
            <UsersRound size={18} /> Patients
          </button>
          {user?.role === "Admin" && (
            <button className={activeTab === "admin" ? "active" : ""} onClick={() => openTab("admin")}>
              <ShieldCheck size={18} /> Admin
            </button>
          )}
          <button className={activeTab === "explain" ? "active" : ""} onClick={() => openTab("explain")}>
            <Brain size={18} /> Explain
          </button>
        </nav>
        <button className="logout" onClick={logout}>
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Clinical command center</span>
            <h1>{activeTab === "dashboard" ? "Disease Cohort Dashboard" : activeTab === "disease" ? "Disease Cohort Page" : activeTab === "patients" ? "Patient Data Management" : activeTab === "admin" ? "Admin Master Data" : "Project Explainability"}</h1>
          </div>
          <div className="user-chip">
            <ShieldCheck size={18} />
            <span>{user?.name || "Loading"} · {user?.role}</span>
          </div>
        </header>
        {activeTab === "dashboard" && <Dashboard token={token} user={user} onOpenDisease={openDisease} />}
        {activeTab === "disease" && <DiseasePage token={token} diseaseId={activeDiseaseId} scope={activeDiseaseScope} onBack={() => openTab("dashboard")} />}
        {activeTab === "patients" && <Patients token={token} user={user} />}
        {activeTab === "admin" && user?.role === "Admin" && <AdminPanel token={token} />}
        {activeTab === "explain" && <Explainability />}
      </section>
    </main>
  );
}
