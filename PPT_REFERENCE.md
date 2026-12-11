# UrbanPulse AI — Complete PPT & Documentation Reference

This document contains **100% verified, project-specific** details for your Capstone PPT: **UML Diagrams** (Use Case, Class, Sequence, Activity), **Database Design (Data Dictionary)**, **AI/ML Pipeline**, **GUI Design (All Developed Screens)**, and **Testing Results**.

---

## 1. Project Overview & Tech Stack
- **Project Name:** UrbanPulse AI — Smart City Civic Operations, Complaint Triage & Flood Risk Intelligence Platform (Ahmedabad)
- **Frontend:** React 19, Vite, React Router DOM, Recharts, Leaflet / React-Leaflet, Lucide Icons, SweetAlert2, Axios
- **Backend:** Node.js, Express.js, Mongoose ODM, JWT (`jsonwebtoken`), `bcrypt`, `cookie-parser`, `cors`
- **Database:** MongoDB (9 collections)
- **AI / ML Microservice:** Python 3, FastAPI, Uvicorn, scikit-learn, pandas, joblib (Port `8000`)

---

## 2. UML Diagrams (Mermaid Code — Ready for PPT)

### A. Use Case Diagram
```mermaid
flowchart LR
    Citizen(["Citizen"])
    DeptOfficer(["Department Officer"])
    CityOps(["City Ops Officer"])
    Analyst(["Data Analyst"])
    Admin(["Super Admin"])

    subgraph UrbanPulse_AI ["UrbanPulse AI System"]
        UC1["Register & Login (JWT)"]
        UC2["Report Issue + Map Pin + Photo"]
        UC3["AI NLP Auto-Detect Category & Priority"]
        UC4["Track My Complaints & Notifications"]
        UC5["View Public Alerts"]
        UC6["Triage & Assign Complaints to Dept"]
        UC7["Broadcast Public Emergency Alerts"]
        UC8["View Ahmedabad Spatial Risk Map"]
        UC9["Update Complaint Status & Resolution Notes"]
        UC10["Run Waterlogging Risk Simulation (ML)"]
        UC11["View Model Metrics & Retrain Pipeline"]
        UC12["Manage Users, Roles & System Settings"]
        UC13["View Audit Logs, Login History & Data Quality"]
    end

    Citizen --> UC1
    Citizen --> UC2
    UC2 --> UC3
    Citizen --> UC4
    Citizen --> UC5

    CityOps --> UC1
    CityOps --> UC6
    CityOps --> UC7
    CityOps --> UC8

    DeptOfficer --> UC1
    DeptOfficer --> UC9

    Analyst --> UC1
    Analyst --> UC10
    Analyst --> UC11

    Admin --> UC1
    Admin --> UC12
    Admin --> UC13
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
```

---

### B. Class Diagram (MongoDB Mongoose Models)
```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String full_name
        +String email
        +String mobile
        +String password_hash
        +String role
        +String city
        +String area
        +Boolean is_active
        +Number session_version
        +Date created_at
    }

    class Complaint {
        +ObjectId _id
        +String complaint_id
        +ObjectId user
        +String title
        +String category
        +String description
        +String city
        +String zone
        +String location
        +Object coordinates
        +String priority
        +String status
        +String department
        +ObjectId assigned_to
        +String photo_url
        +String resolution_notes
        +Array updates
        +Date created_at
    }

    class Alert {
        +ObjectId _id
        +String title
        +String description
        +String category
        +String priority
        +String city
        +String zone
        +String status
        +String instructions
        +Boolean is_public
        +Date published_at
    }

    class Notification {
        +ObjectId _id
        +ObjectId user
        +String title
        +String message
        +String type
        +String related_complaint_id
        +String link
        +Boolean is_read
        +Date created_at
    }

    class Prediction {
        +ObjectId _id
        +String prediction_id
        +String prediction_type
        +String zone_id
        +String zone_name
        +Object input_features
        +Object result
        +String risk_level
        +Number risk_score
        +String recommendation
        +String source
        +ObjectId created_by
        +Date created_at
    }

    class Zone {
        +ObjectId _id
        +String zone_id
        +String name
        +String code
        +String city
        +Number elevation_m
        +Number drainage_index
        +String current_risk
        +Object coordinates
    }

    class AuditLog {
        +ObjectId _id
        +String event_type
        +String action
        +ObjectId actor_id
        +String actor_email
        +String actor_role
        +String target_resource
        +String status
        +String ip_address
        +Date created_at
    }

    class SystemSetting {
        +ObjectId _id
        +Number sla_hours_critical
        +Boolean auto_triage_enabled
        +Boolean maintenance_mode
    }

    User "1" --> "0..*" Complaint : submits
    User "1" --> "0..*" Notification : receives
    User "1" --> "0..*" Prediction : triggers
    User "1" --> "0..*" AuditLog : generates
    Zone "1" --> "0..*" Prediction : evaluated_for
```

---

### C. Sequence Diagram (End-to-End Complaint + AI Triage + Resolution)
```mermaid
sequenceDiagram
    actor C as Citizen
    participant FE as React Frontend
    participant BE as Node.js / Express API
    participant ML as Python FastAPI ML
    participant DB as MongoDB
    actor CO as City Ops Officer
    actor DO as Dept Officer

    C->>FE: Enter Title & Description, click "AI Auto-Detect"
    FE->>BE: POST /api/predictions/suggest-category
    BE->>ML: POST /predict/nlp/classify
    ML-->>BE: { predicted_category, predicted_priority, confidence }
    BE-->>FE: Auto-filled Category & Priority

    C->>FE: Pin Map Location + Photo + Submit
    FE->>BE: POST /api/complaints
    BE->>DB: Save Complaint (status: Pending)
    BE->>DB: Create Notification for CITY_OFFICER
    BE-->>FE: 201 Created (CMP-1000X)

    CO->>FE: Open /city-ops/complaints & Assign Dept
    FE->>BE: PUT /api/complaints/:id/assign
    BE->>DB: Update department & assigned_to
    BE->>DB: Notify DEPT_OFFICER

    DO->>FE: Open /department-officer/complaints & Resolve
    FE->>BE: PUT /api/complaints/:id/status (Resolved + Note)
    BE->>DB: Update status & resolution_notes
    BE->>DB: Notify Citizen (SUCCESS)
    C->>FE: View Resolved status & note in /citizen/complaints
```

---

### D. Activity Diagram
```mermaid
flowchart TD
    Start([Start]) --> Login["User Logs In (/login)"]
    Login --> RoleCheck{"Check user.role"}
    RoleCheck -->|CITIZEN| C1["Report Issue + AI Auto-Detect"]
    C1 --> C2["Complaint Saved (Pending)"]
    C2 --> CO1["City Ops Triages & Assigns Dept"]
    CO1 --> DO1["Dept Officer Inspects & Resolves"]
    DO1 --> N1["Citizen Notified (Resolved)"]
    RoleCheck -->|DATA_ANALYST| A1["Run Waterlogging ML Simulation"]
    A1 --> A2["Prediction Logged to MongoDB"]
    RoleCheck -->|SUPER_ADMIN| S1["Monitor KPIs, Users, Audit Logs & Data Quality"]
    N1 --> End([End])
    A2 --> End
    S1 --> End
```

---

## 3. Database Design (Data Dictionary — MongoDB)

### 1. `users` (`backend/models/userModel.js`)
| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | Unique user identifier |
| `full_name` | String | Required, trimmed | User's full name |
| `email` | String | Required, Unique, Lowercase | Login email |
| `mobile` | String | Required | 10-digit mobile number |
| `password_hash` | String | Required | Bcrypt hashed password |
| `role` | String | Enum: `CITIZEN`, `DEPT_OFFICER`, `CITY_OFFICER`, `DATA_ANALYST`, `SUPER_ADMIN` | RBAC role |
| `city` | String | Default: `Ahmedabad` | Assigned city |
| `area` | String | Optional | Zone / area |
| `is_active` | Boolean | Default: `true` | Account active status |
| `session_version` | Number | Default: `0` | Token invalidation counter |

### 2. `complaints` (`backend/models/complaintModel.js`)
| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `complaint_id` | String | Unique, Indexed (`CMP-1000X`) | Human-readable ticket ID |
| `user` | ObjectId | Ref: `User`, Required | Citizen who submitted |
| `title` | String | Required | Short issue title |
| `category` | String | Required | Issue category |
| `description` | String | Required | Detailed description |
| `zone` / `location` | String | `location` Required | Zone & street/landmark |
| `coordinates` | Object | `{ lat: Number, lng: Number }` | Leaflet map pin |
| `priority` | String | Enum: `Low`, `Medium`, `High`, `Critical` | Case-normalized priority |
| `status` | String | Enum: `Pending`, `In Progress`, `Resolved`, `Closed` | Workflow status |
| `department` | String | Default: `General / Unassigned` | Assigned department |
| `assigned_to` | ObjectId | Ref: `User`, Default: `null` | Assigned officer |
| `photo_url` | String | Default: `null` | Base64 image data URL |
| `resolution_notes` | String | Default: `""` | Officer's closing remark |
| `updates` | Array | `[{ text, author, status_change, date }]` | Audit trail timeline |

### 3. `alerts` (`backend/models/alertModel.js`)
| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `title` | String | Required | Alert headline |
| `description` | String | Required | Alert details |
| `category` | String | Required | Weather, Traffic, Infrastructure, etc. |
| `priority` | String | Enum: `Low`, `Medium`, `High`, `Critical` | Severity level |
| `zone` | String | Optional | Target Ahmedabad zone |
| `status` | String | Enum: `Active`, `Resolved`, `Closed` | Alert lifecycle state |
| `is_public` | Boolean | Default: `true` | Visible on Citizen portal |

### 4. `predictions` (`backend/models/predictionModel.js`)
| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `prediction_id` | String | Unique | Inference ID |
| `prediction_type` | String | `WATERLOGGING` / `NLP_TRIAGE` | Model pipeline type |
| `zone_name` | String | Optional | Target zone |
| `input_features` | Object | Mixed | Rainfall, elevation, drainage, saturation |
| `risk_level` | String | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` | Predicted risk tier |
| `risk_score` | Number | `0.0 - 1.0` | Probability / risk score |
| `recommendation` | String | Optional | Suggested municipal action |
| `source` | String | `ml_service` / `heuristic_fallback` | Inference engine source |

### 5. `zones` (`backend/models/zoneModel.js`)
| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `zone_id` | String | Unique (`Z-AMD-01`..`07`) | Zone code |
| `name` | String | Required | Ahmedabad zone name |
| `elevation_m` | Number | Number | Average elevation in meters |
| `drainage_index` | Number | `0.0 - 1.0` | Drainage capacity score |
| `current_risk` | String | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` | Current risk state |

### 6. `notifications`, `auditlogs`, `systemsettings`, `passwordresets`
- **`notifications`:** `user` (Ref `User`), `title`, `message`, `type`, `related_complaint_id`, `is_read`, `created_at`.
- **`auditlogs`:** `event_type` (`AUDIT` | `LOGIN` | `SECURITY`), `action`, `actor_id`, `actor_email`, `actor_role`, `status`, `ip_address`, `created_at`.
- **`systemsettings`:** `sla_hours_critical`, `auto_triage_enabled`, `maintenance_mode`.
- **`passwordresets`:** `user`, `token_hash`, `expires_at`.

---

## 4. AI / Machine Learning Pipeline (`ml_service/`)
1. **Waterlogging Risk Model (`waterlogging_model.joblib`):**
   - **Algorithm:** `RandomForestClassifier` with `ColumnTransformer`
   - **Dataset:** `ml_service/data/ahmedabad_waterlogging.csv` (`850` rows, `8` columns)
   - **Verified Metrics:** Accuracy `91.18%`, Weighted F1 `0.9091`
2. **Complaint Category NLP Model (`complaint_category_model.joblib`):**
   - **Algorithm:** `TfidfVectorizer(ngram_range=(1,2))` + `LogisticRegression`
   - **Dataset:** `ml_service/data/ahmedabad_complaints_nlp.csv` (`800` rows, `4` columns)
   - **Verified Metrics:** Accuracy `100.00%`, F1 `1.0000`
3. **Complaint Priority NLP Model (`complaint_priority_model.joblib`):**
   - **Algorithm:** `TfidfVectorizer` + `LogisticRegression`
   - **Verified Metrics:** Accuracy `41.25%`, F1 `0.4203`
4. **Fallback:** Deterministic mathematical & keyword heuristics in `backend/services/predictionService.js` when FastAPI is offline.

---

## 5. GUI Design — All Developed Screens by Role

- **Authentication:** `/login`, `/signup`, `/forgot-password`, `/reset-password`
- **Citizen Portal:** `/citizen/dashboard`, `/citizen/report` (Map Pin + Photo + AI Auto-Detect), `/citizen/complaints`, `/citizen/alerts`, `/citizen/notifications`, `/citizen/profile`, `/citizen/settings`
- **Department Officer Portal:** `/department-officer/dashboard`, `/department-officer/complaints`, `/department-officer/tasks`, `/department-officer/alerts`, `/department-officer/progress`, `/department-officer/reports`
- **City Operations Portal:** `/city-ops/dashboard`, `/city-ops/complaints`, `/city-ops/alerts`, `/city-ops/city`, `/city-ops/city/zones`, `/city-ops/city/risk-map`, `/city-ops/ai`, `/city-ops/anomalies`, `/city-ops/analytics`
- **Data Analyst Portal:** `/analyst/dashboard` (Model Metrics, Waterlogging Risk Simulator, Zone Telemetry, Inference History, Retrain Pipeline)
- **Super Admin Portal:** `/admin/dashboard`, `/admin/users`, `/admin/users/add`, `/admin/users/roles`, `/admin/users/activity`, `/admin/city/*`, `/admin/ai/*`, `/admin/data/*` (Sources, Quality, Sync, Historical), `/admin/complaints/*`, `/admin/alerts/*`, `/admin/analytics/*`, `/admin/security/*` (Audit Logs, Login History, Security Events), `/admin/settings/*` (General, System Health, Backup & Recovery)

---

## 6. Testing & Build Verification
- **Automated Tests (`npm test`):** **125/125 passing** across **41 suites** (0 failures).
- **Production Build (`npm run build`):** Passed cleanly with Rollup vendor chunking (`react-vendor`, `charts-vendor`, `map-vendor`).

---

## 7. Branded Email Notification System & UI Polish (Latest Additions)
- **Email Service (`backend/services/emailService.js` via `nodemailer`):**
  - Branded **UrbanPulse AI** HTML template (`buildUrbanPulseEmail`) with logo badge, gradient header, Complaint/Reference ID, color-coded status badge, details table, CTA button, and footer.
  - **5 Automated Email Triggers:**
    1. Complaint Registration (`createComplaint`) $\rightarrow$ Citizen confirmation
    2. Complaint Assignment (`assignComplaint`) $\rightarrow$ Assigned Department Officer
    3. Status Resolution (`updateComplaintStatus`) $\rightarrow$ Citizen update with resolution note
    4. Public Alert Broadcast (`createAlert`) $\rightarrow$ All active Citizens
    5. User Onboarding (`createAdminUser`) $\rightarrow$ New user welcome email
- **Responsive UI Polish (`src/styles/responsive.css`):**
  - Inline `.navbar-left` alignment, responsive `.dashboard-grid` breakpoints, `.table-container` horizontal scroll, and mobile `.drawer` sizing.
- **Updated Test Count:** `127` automated tests across `42` suites (`backend/tests/emailService.test.js` added).
