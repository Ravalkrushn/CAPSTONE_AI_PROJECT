# 8. UrbanPulse AI — System Architecture

![UrbanPulse AI Architecture Diagram](C:\Users\raval\.gemini\antigravity-ide\brain\e10734f1-5731-40b2-932a-4d772ee999d2\urbanpulse_architecture_diagram_1793126671346.jpg)

---

## 🏛️ Architecture Overview

**UrbanPulse AI** is structured as a decoupled, multi-tiered predictive urban operations platform tailored for modern municipal management (specifically aligned with Ahmedabad urban zones).

```mermaid
graph TD
    subgraph Tier1["1. Client & Presentation Tier (React 19 + Vite)"]
        CP["Citizen Portal (Public Complaints & Tracking)"]
        MOC["Municipal Operations Command (Admin & Field Dashboard)"]
        UI_Components["Leaflet Map Engine | Recharts Analytics | Lucide Icons"]
    end

    subgraph Tier2["2. API Gateway & Security Tier (Node.js + Express 5)"]
        GW["Express 5 Gateway (Port 5000)"]
        SEC["JWT + HttpOnly Cookies | CORS | Rate Limiter | RBAC Middleware"]
    end

    subgraph Tier3["3. Core Application Services (Node.js Backend)"]
        AUTH_SVC["Auth & RBAC Service (Admin/Officer/Citizen)"]
        COMPLAINT_SVC["Complaint Lifecycle Engine (SLA & Status Tracker)"]
        ALERT_SVC["Alert & Notification Engine"]
        AUDIT_SVC["Audit Logging & User Management"]
    end

    subgraph Tier4["4. AI & Predictive Analytics Pipeline (Python Microservice)"]
        ETL["Data Ingestion & Feature Engineering (Pandas / NumPy)"]
        WATERLOG_MDL["Waterlogging & Flood Risk Model (XGBoost / Random Forest)"]
        TRAFFIC_MDL["Traffic Congestion Predictor"]
        NLP_MDL["NLP Complaint Auto-Categorization (TF-IDF / Classifier)"]
        ANOMALY_MDL["Urban Anomaly Detector (Isolation Forest / Z-Score)"]
    end

    subgraph Tier5["5. Persistence & External Data Layer"]
        DB[("MongoDB Database\n- Users\n- Complaints\n- Alerts\n- Predictions\n- Audit Logs")]
        EXT_API["Open Weather / IMD APIs | Ahmedabad GeoJSON Datasets"]
    end

    CP & MOC -->|REST API over HTTPS| GW
    GW --> SEC
    SEC --> AUTH_SVC & COMPLAINT_SVC & ALERT_SVC & AUDIT_SVC
    AUTH_SVC & COMPLAINT_SVC & ALERT_SVC & AUDIT_SVC <-->|Mongoose ODM| DB
    COMPLAINT_SVC -.->|Batch / Event Dispatch| ETL
    ETL --> WATERLOG_MDL & TRAFFIC_MDL & NLP_MDL & ANOMALY_MDL
    EXT_API -.->|Weather & Spatial Feeds| ETL
    WATERLOG_MDL & TRAFFIC_MDL & NLP_MDL & ANOMALY_MDL -->|Write Inferences| DB
```

---

## 🔍 Detailed Tier Breakdown

### 1. Client & Presentation Tier
- **Framework**: React 19 + Vite 8
- **Routing**: `react-router-dom` v7 with role-based protected routes
- **Visualization**:
  - `leaflet` & `react-leaflet` for interactive spatial risk mapping (Zone & Ward heatmaps)
  - `recharts` for urban analytics, SLA resolution times, and trend curves
- **User Portals**:
  - **Citizen Interface**: Incident reporting with geotagging, status tracking, OTP/Password login
  - **Command Center**: Real-time municipal dashboard, department assignments, SLA escalations, prediction controls

### 2. API Gateway & Security Tier
- **Core Engine**: Node.js v20+ with Express 5
- **Authentication**: JWT stored in `HttpOnly`, `SameSite` cookies
- **Security Middleware**:
  - Role-Based Access Control (`roleMiddleware.js` for admin, officer, citizen)
  - CORS with origin whitelist
  - Password hashing with `bcrypt`

### 3. Core Application Backend Services
- [complaintRoutes.js](file:///c:/Users/raval/Desktop/capstone_project_2026/backend/routes/complaintRoutes.js): Full complaint lifecycle (New, Assigned, In-Progress, Resolved, Verified).
- [alertRoutes.js](file:///c:/Users/raval/Desktop/capstone_project_2026/backend/routes/alertRoutes.js) & [notificationRoutes.js](file:///c:/Users/raval/Desktop/capstone_project_2026/backend/routes/notificationRoutes.js): Push notifications and hazard alerts.
- [userRoutes.js](file:///c:/Users/raval/Desktop/capstone_project_2026/backend/routes/userRoutes.js) & [authRoutes.js](file:///c:/Users/raval/Desktop/capstone_project_2026/backend/routes/authRoutes.js): Account governance and credential security.

### 4. AI & Predictive Analytics Pipeline
- **Flagship Model**: Waterlogging & Urban Flood Risk Predictor (utilizing historical rain, topography, and complaint clusters).
- **Secondary Models**:
  - **Traffic Congestion Index** (peak hour and bottleneck analysis).
  - **Citizen Complaint NLP** (automated department and urgency classification).
  - **Anomaly Detection** (unusual spikes in civic issues per ward).

### 5. Data & Storage Layer
- **Primary Database**: MongoDB (NoSQL) with Mongoose schemas:
  - `User`, `Complaint`, `Alert`, `Notification`, `PasswordReset`, `Prediction`, `Zone`
- **External Interfaces**: Open-Meteo / IMD Weather feeds and GeoJSON boundaries of municipal wards.
