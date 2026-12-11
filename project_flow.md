# UrbanPulse AI — Complete Project Workflow & Panel-by-Panel Flow

This document maps out the **complete end-to-end lifecycle** of requests, alerts, and AI predictions across **all 5 panels** in UrbanPulse AI—showing what happens at each step, where the data goes next, and how every role interacts.

---

## 1. End-to-End Request Lifecycle (What Happens After Submission?)

```mermaid
flowchart TD
    A["1. Citizen submits issue (/citizen/report)"] -->|"Saved in MongoDB (status: Pending)"| B["2. Auto-Notification sent to City Ops Officers"]
    B --> C["3. City Ops Officer reviews (/city-ops/complaints)"]
    C -->|"Assigns to Department & Officer"| D["4. Status & Dept updated + Notification sent to Dept Officer"]
    D --> E["5. Dept Officer inspects & works (/department-officer/complaints)"]
    E -->|"Updates status to In Progress / Resolved + Note"| F["6. Notification sent back to Citizen"]
    F --> G["7. Citizen sees updated status (/citizen/complaints)"]
    C -.->|"If critical/city-wide"| H["8. City Ops broadcasts Public Alert (/city-ops/alerts)"]
    H --> I["9. All Citizens see Alert (/citizen/alerts)"]
    J["10. Data Analyst runs ML Simulation (/analyst/dashboard)"] -->|"Logs prediction to MongoDB"| K["11. Super Admin monitors all KPIs, Users & Audit Logs (/admin/dashboard)"]
```

### Step-by-Step Sequential Chain:
1. **Citizen Submits Request (`/citizen/report`):**
   - Citizen fills out the complaint form (or uses **AI Auto-Detect** to auto-fill Category & Priority) and clicks **Submit**.
   - **Where it goes:** Saved to MongoDB `complaints` collection with `status: "Pending"` and `department: "General / Unassigned"`.
   - **What happens next:** Backend automatically creates a `COMPLAINT_NEW` notification for all `CITY_OFFICER` accounts.
2. **City Operations Officer Triages & Assigns (`/city-ops/complaints`):**
   - City Ops Officer sees the new complaint in their dashboard and complaints queue.
   - They open the complaint drawer, select a **Department** (e.g., *Water & Sewage*, *Roads & Infrastructure*) and optionally a specific **Department Officer**, and click **Assign**.
   - **Where it goes:** Updates the complaint's `department` and `assigned_to` fields in MongoDB and logs an entry in `complaint.updates`.
   - **What happens next:** Backend sends a notification to the assigned `DEPT_OFFICER` (and updates their queue).
3. **Department Officer Executes Field Work (`/department-officer/complaints` & `/department-officer/tasks`):**
   - Department Officer sees the assigned complaint in their panel.
   - They update the status to **`In Progress`** while working on it, and then **`Resolved`** (or **`Closed`**) with a **Resolution Note** (e.g., *"Drain cleared and pump deployed"*).
   - **Where it goes:** Updates `status`, `resolution_notes`, and `updates[]` in MongoDB.
   - **What happens next:** Backend automatically sends a real-time notification (`SUCCESS` / `INFO`) to the **Citizen** who filed the complaint.
4. **Citizen Receives Update (`/citizen/complaints` & `/citizen/notifications`):**
   - Citizen sees the notification bell update and can open **My Complaints** to view the new status badge (`Resolved`) and the officer's resolution note.
5. **Escalation to Public Alert (Optional):**
   - If the issue is severe (e.g., major flooding), the **City Ops Officer** or **Super Admin** broadcasts a **Public Alert** (`/city-ops/alerts` or `/admin/alerts`), which immediately appears on every **Citizen's** `/citizen/alerts` page.
6. **Super Admin Oversight (`/admin/dashboard`):**
   - Every complaint, alert, prediction, and user action is aggregated live on the **Super Admin** panel for city-wide monitoring, SLA configuration, and audit logging.

---

## 2. Entry Point & Role Routing (`/login`, `/signup`)
1. **Unauthenticated users** arriving at `/` are redirected to `/login`.
2. **New Citizens** can register at `/signup` (Full Name, Email, 10-digit Mobile, City, Area/Zone, Password).
3. **Login (`/login`)** authenticates via JWT and redirects based on `user.role`:
   - `CITIZEN` $\rightarrow$ `/citizen/dashboard`
   - `DEPT_OFFICER` $\rightarrow$ `/department-officer/dashboard`
   - `CITY_OFFICER` $\rightarrow$ `/city-ops/dashboard`
   - `DATA_ANALYST` $\rightarrow$ `/analyst/dashboard`
   - `SUPER_ADMIN` $\rightarrow$ `/admin/dashboard`

---

## 3. Complete Panel-by-Panel Workflows

<details>
<summary><strong>Panel 1: Citizen (<code>CITIZEN</code>)</strong></summary>

- **Dashboard (`/citizen/dashboard`):** Views personal complaint counts (Total, Pending, In Progress, Resolved), quick action buttons, and recent public alerts.
- **Report Issue (`/citizen/report`):**
  - **Form Inputs:** Title, Description, **AI Auto-Detect Category & Priority** button (calls `/api/predictions/suggest-category`), Category, Priority (`Low`, `Medium`, `High`, `Critical`), City, Zone, Location/Landmark, Interactive Map Pin (`lat`/`lng`), and Live Camera / File Photo Upload.
- **My Complaints (`/citizen/complaints`):** Filters personal complaints by status (*All*, *Pending*, *In Progress*, *Resolved*) and opens the detail drawer to see officer remarks and status timeline.
- **Public Alerts (`/citizen/alerts`):** Views active municipal warnings (flooding, traffic, utilities).
- **Notifications (`/citizen/notifications`):** Reads real-time updates when their complaint is assigned or resolved.
- **Profile & Settings (`/citizen/profile`, `/citizen/settings`):** Updates personal info and notification preferences.

</details>

<details>
<summary><strong>Panel 2: Department Officer (<code>DEPT_OFFICER</code>)</strong></summary>

- **Dashboard (`/department-officer/dashboard`):** Views department KPIs (Assigned Tasks, Pending, In Progress, Completed) and urgent department alerts.
- **Assigned Complaints (`/department-officer/complaints`):** Views complaints routed to their department, inspects citizen photos/coordinates, updates status (`Pending` $\rightarrow$ `In Progress` $\rightarrow$ `Resolved`), and adds resolution notes.
- **Tasks (`/department-officer/tasks`):** Manages field tasks and operational checklists.
- **Alerts (`/department-officer/alerts`):** Views active operational alerts relevant to their department.
- **Progress & Reports (`/department-officer/progress`, `/department-officer/reports`):** Tracks SLA compliance, resolution rates, and department performance.

</details>

<details>
<summary><strong>Panel 3: City Operations Officer (<code>CITY_OFFICER</code>)</strong></summary>

- **City Ops Dashboard (`/city-ops/dashboard`):** Views live KPIs (Active Zones, High-Risk Zones, Open Alerts, Pending Complaints, Active Anomalies), interactive Ahmedabad Risk Map, High-Priority Alerts, AI Inundation Risk Trends, and Recent Operational Activity.
- **All Complaints (`/city-ops/complaints`):** Filters all city-wide complaints and **assigns them to Departments / Officers**.
- **Alerts & Broadcasting (`/city-ops/alerts`):**
  - Views active alerts and high-risk ML anomalies.
  - **Broadcast Alert Form:** Title, Category, Zone, Severity, Department, Description, Recommended Instructions, and Public visibility toggle. Can also mark alerts as `Resolved`.
- **City Overview, Zones & Risk Map (`/city-ops/city`, `/city-ops/city/zones`, `/city-ops/city/risk-map`):** Monitors all 7 Ahmedabad zones, elevation, drainage capacity, and risk scores.
- **AI Predictions, Anomalies & Analytics (`/city-ops/ai`, `/city-ops/anomalies`, `/city-ops/analytics`):** Views 24h monsoon risk curves, zone forecasts, and city-wide analytics.

</details>

<details>
<summary><strong>Panel 4: Data Analyst (<code>DATA_ANALYST</code>)</strong></summary>

- **Analyst Dashboard (`/analyst/dashboard`):**
  - **Model Metrics:** Views live Accuracy, Precision, Recall, F1-Score, and Latency for the **Waterlogging RF/XGB Model** and **Complaint NLP Classifier**.
  - **Waterlogging Risk Simulator:**
    - **Form Inputs:** `Zone Name`, `Rainfall (mm)`, `Forecast Rainfall (mm)`, `Elevation (m)`, `Drainage Capacity (0–1)`, `Soil Saturation (0–1)`.
    - **Output:** Calls `/api/predictions/predict-risk` and displays `risk_level` (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`), `risk_score`, contributing factors, and recommended action.
  - **Zone Telemetry & Prediction History:** Filters zones and views logged ML inferences.
  - **Retrain Pipeline:** Triggers `/api/predictions/retrain` to recalibrate model metrics.

</details>

<details>
<summary><strong>Panel 5: Super Admin (<code>SUPER_ADMIN</code>)</strong></summary>

- **City Command Center (`/admin/dashboard`):** Views platform-wide KPIs (Total Complaints, Monitored Zones, Active Alerts, Prediction Accuracy), AI Prediction Dynamics chart, Recent Critical Alerts, Complaints by Category chart, and System Health.
- **User & Role Management (`/admin/users`, `/admin/users/add`, `/admin/users/roles`, `/admin/users/activity`):**
  - Creates new users/officers, assigns or updates roles (`CITIZEN`, `DEPT_OFFICER`, `CITY_OFFICER`, `DATA_ANALYST`, `SUPER_ADMIN`), and activates/suspends accounts.
- **City & Zone Management (`/admin/city`, `/admin/city/zones`, `/admin/city/risk-map`):** Full CRUD over municipal zones and spatial risk monitoring.
- **AI & Data Management (`/admin/ai`, `/admin/ai/models`, `/admin/ai/performance`, `/admin/ai/history`, `/admin/data/*`):** Manages ML models, evaluates performance, exports prediction history CSVs, and monitors data quality.
- **Complaints & Alerts Oversight (`/admin/complaints/*`, `/admin/alerts/*`):** Full visibility and control over all complaints, department assignments, high-priority alerts, recommendations, and actions taken.
- **Analytics & Reports (`/admin/analytics/*`):** City analytics, risk analysis, prediction reports, department reports, and report exports.
- **Security & System Settings (`/admin/security/audit-logs`, `/admin/security/login-history`, `/admin/settings/general`):** Configures `sla_hours_critical`, `auto_triage_enabled`, `maintenance_mode`, and reviews audit/login logs.

</details>

---

## 4. Data Storage & Database Architecture
- **Primary Database:** **MongoDB** (via **Mongoose ODM** in the Node.js/Express backend, configured via `MONGO_URI` in `backend/.env`).
- **MongoDB Collections (8 Models in `backend/models/`):**
  1. `users` (`userModel.js`) — Accounts, hashed passwords, roles, department/zone assignments.
  2. `complaints` (`complaintModel.js`) — Citizen complaints, coordinates, Base64 `photo_url`, priority, status, and update timeline.
  3. `alerts` (`alertModel.js`) — Public and operational municipal alerts.
  4. `notifications` (`notificationModel.js`) — Real-time user and role-based notifications.
  5. `predictions` (`predictionModel.js`) — Logged ML waterlogging and NLP inference results.
  6. `zones` (`zoneModel.js`) — Ahmedabad municipal zones with elevation, drainage index, and risk levels.
  7. `systemsettings` (`systemSettingModel.js`) — Global SLA, auto-triage, and maintenance settings.
  8. `passwordresets` (`passwordResetModel.js`) — Password reset tokens.
- **Machine Learning Datasets (`ml_service/data/`):**
  - `ahmedabad_waterlogging.csv` and `ahmedabad_complaints_nlp.csv` power the Python FastAPI ML microservice (`ml_service/main.py`), with deterministic fallback rules in Node.js if the Python service is offline.


---

## 5. Latest Activated Modules & Live Demo Enhancements (Updated)
All previously pending backend and ML modules are now **100% live and connected**:

1. **Python FastAPI ML Service (`ml_service/` on Port 8000):**
   - Trained `.joblib` models (`waterlogging_model.joblib`, `complaint_category_model.joblib`, `complaint_priority_model.joblib`) are active and serving real-time predictions.
   - `predictionService.js` maps Node.js payloads directly to FastAPI `/predict/waterlogging` and `/predict/nlp/classify` (with deterministic fallback if offline).
2. **Live Security & Audit Trail (`/api/security/*`):**
   - `authController.js` and `authorize.js` now persist real `LOGIN`, `AUDIT`, and `SECURITY` events into MongoDB `auditlogs` (`USER_LOGIN`, `LOGIN_FAILED`, `FAILED_LOGIN_ATTEMPT`, `UNAUTHORIZED_ACCESS_ATTEMPT`).
   - **Audit Logs**, **Login History**, **Security Events**, and **User Activity** (`/api/users/activity`) display live MongoDB records.
3. **Live Data Management (`/api/data/*`):**
   - **Data Sources (`/admin/data/sources`):** Displays live MongoDB collection counts and CSV dataset sizes.
   - **Data Quality (`/admin/data/quality`):** Validates `ahmedabad_waterlogging.csv` (`850` rows, `8` columns) and `ahmedabad_complaints_nlp.csv` (`800` rows, `4` columns) with `100%` completeness.
   - **Data Sync (`/admin/data/sync`):** Shows live MongoDB and ML artifact synchronization status.
4. **Live System Health & Backup (`/api/system/*`):**
   - **System Health (`/admin/settings/health`):** Displays live Node.js API, MongoDB `readyState`, ML service status, and memory RSS.
   - **Backup & Recovery (`/admin/settings/backup`):** Supports triggering and listing session database snapshots.
5. **Verified End-to-End Fixes:**
   - **Department Officer:** Sees all assigned department complaints (e.g., *Water Supply and Drainage*) in `/department-officer/complaints`.
   - **User Management:** `AddUser` (`/admin/users/add`) supports `name` / `full_name` and displays exact validation errors.
   - **Data Analyst:** `AnalystDashboard` Inference History table renders `prediction_id`, `created_at`, `zone_name`, `source`, and `input_features`.

6. **Branded Email Notification System (`backend/services/emailService.js`):**
   - Integrated `nodemailer` SMTP delivery with branded **UrbanPulse AI** HTML email templates (logo badge, dark-navy gradient header, Reference/Complaint ID, status badge, details table, CTA button, and footer).
   - **5 Live Email Triggers:**
     - **Complaint Submitted (`Pending`):** Confirmation email sent to the Citizen.
     - **Complaint Assigned:** Assignment email sent to the assigned Department Officer.
     - **Status Updated (`In Progress` / `Resolved` / `Closed`):** Real-time status & officer note email sent to the Citizen.
     - **Public Alert Broadcast (`is_public: true`):** Emergency alert email sent to all active Citizens.
     - **New User Created (`/admin/users/add`):** Welcome onboarding email sent to the new user.
7. **Responsive UI & Navbar Polish (`src/styles/responsive.css`):**
   - Fixed `.admin-navbar` and `.navbar-left` horizontal alignment, responsive tablet/mobile grid stacking, horizontal table scrolling, and mobile drawer sizing.
