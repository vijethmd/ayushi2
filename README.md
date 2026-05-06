# Ayushi - Ayurvedic Patient Data Management System

Ayushi is a full-stack portfolio project for managing Ayurvedic patient records, treatment plans, follow-ups, outcomes, and AI-assisted clinical insights.

## What It Solves

Many Ayurvedic patients leave treatment midway, which makes it difficult for doctors to reach proper conclusions or prepare reliable clinical studies. Ayushi tracks the complete treatment journey:

- Patient registration and prakriti profile
- Diagnosis and disease category
- Treatment plans and prescribed medicines
- Follow-up visits with symptom and adherence scores
- Final outcome: `Cured`, `Ongoing`, or `Left Treatment`
- AI-generated analysis of treatment patterns and dropout risk

## Tech Stack

- Frontend: React with `useState` and `useEffect`
- Backend: Node.js, Express
- Database: MySQL with normalized relational tables
- Auth: OTP-based login plus JWT session
- AI: Gemini API integration with a demo fallback

## Database Design

The schema uses normalization principles:

- `roles` and `users` separate access control from clinical records.
- `patients` stores identity and registration data only.
- `prakriti_profiles` stores Ayurvedic constitution data in a one-to-one patient table.
- `diseases` and `medicines` are master tables to avoid repeated text.
- `patient_diagnoses` connects patients to diseases.
- `treatment_plans` connects diagnoses to doctors.
- `treatment_plan_medicines` is a junction table for many-to-many plan/medicine relationships.
- `visits` tracks progress over time.
- `outcome_categories` and `treatment_outcomes` keep final conclusions queryable.
- `ai_insights` stores generated clinical analysis.
- `audit_logs` records important actions.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Edit `.env` and set your MySQL password:

```env
DB_USER=root
DB_PASSWORD=your_mysql_password
```

4. Open MySQL Workbench and run:

```sql
source /Users/vijethmd/Documents/Playground/ayushi/database/schema.sql;
source /Users/vijethmd/Documents/Playground/ayushi/database/seed.sql;
source /Users/vijethmd/Documents/Playground/ayushi/database/004_expand_seed_data.sql;
```

If Workbench does not support `source`, open and run these files in order:

1. `database/schema.sql`
2. `database/seed.sql`
3. `database/004_expand_seed_data.sql`

5. Start the app:

```bash
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5001/api/health

To add a large interview-demo dataset after the normal SQL setup:

```bash
npm run seed:bulk
```

The bulk seed generator is idempotent, so running it again updates/keeps the same generated cohort instead of duplicating it.

## Demo Login

Use any seeded email:

- `admin@ayushi.test`
- `meera@ayushi.test`
- `arjun@ayushi.test`

Demo OTP:

```text
123456
```

## Gemini AI

The app works without a Gemini key by returning a demo insight. To enable real Gemini analysis, add this to `.env`:

```env
GEMINI_API_KEY=your_key_here
```

## Interview Explanation

You can explain the project in this order:

1. The real-world problem is patient dropout in Ayurveda, which reduces reliable clinical conclusions.
2. The database is normalized so repeated entities like diseases, medicines, roles, and outcomes are stored once.
3. Treatment is modeled as a journey: patient -> diagnosis -> plan -> medicines and visits -> outcome.
4. OTP login and role middleware protect clinical actions.
5. Analytics identify cured, ongoing, and left-treatment groups.
6. Gemini summarizes trends such as low adherence and missed follow-ups as dropout-risk signals.

## Role-Based Access

Ayushi has two primary roles:

- `Doctor`: can add patients, view all clinic patient records, switch the dashboard to `My Patients`, edit patients/treatment plans they own, update treatment status/outcome, and add prescriptions.
- `Admin`: can view and edit all patient/treatment data, access all disease cohorts, and manage disease master data.

The database was designed for this without destructive changes:

- `users.role_id` links each user to `roles`.
- `patients.registered_by` records the doctor/admin who registered the patient.
- `treatment_plans.doctor_id` records the treating doctor.
- The API checks ownership before allowing doctor edits, while admin bypasses ownership checks.
