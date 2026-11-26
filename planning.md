# UrbanPulse AI — Execution Blueprint & Roadmap (0% to 50% Milestone)

> **Document:** Project Implementation Plan for 0% Progress Modules  
> **Target Goal:** Transition all unbuilt / 0% components to a robust **50% Functional Working Baseline (MVP)**  
> **Focus Areas:** AI / Machine Learning Engine, Data Analyst Role & Portal, Core Database Stubs (Zones & Dashboards), and Automated Testing Suite.  
> **Special Note:** Rigorous focus on AI/ML architecture, feature engineering, realistic datasets, and seamless Node.js integration.

---

## 1. Audit Summary: Identification of 0% Progress Modules

Based on the official audit in `PROJECT_STATUS.md`, the following core areas currently sit at **0% code completion**:

| Module / Component | Current State | Code Evidence | Target (50% Milestone) |
| :--- | :---: | :--- | :--- |
| **1. AI / ML Engine** | **0%** | Zero model files, zero Python scripts, 0-byte stubs (`predictionRoutes.js`, `predictionController.js`, `predictionModel.js`, `predictionService.js`). | Functional ML pipeline with 2 trained models (Waterlogging + NLP Triage), inference API, and live UI wiring. |
| **2. Data Analyst Role & Portal** | **0%** | Mentioned in schema enum, but **0 routes** in `App.jsx`, no menu in `AdminSidebar.jsx`, redirects directly to 403 Unauthorized. | Dedicated `/analyst/*` portal, sidebar navigation, model monitoring, and data quality views. |
| **3. Zone Model & API** | **0%** | `backend/models/zoneModel.js` is 0 bytes; no `/api/zones` endpoint exists. | Mongoose schema with Ahmedabad's 7 municipal zones, GeoJSON boundaries, and `/api/zones` CRUD. |
| **4. Dashboard Aggregation Engine** | **0%** | `dashboardRoutes.js` and `dashboardController.js` are 0 bytes; Admin/City Ops dashboards use hardcoded mock numbers. | Real MongoDB aggregation pipeline (`$facet`, `$group`) serving dynamic stats to dashboards. |
| **5. Automated Testing Suite** | **0%** | 0 automated unit, integration, or E2E tests exist in the repository. | Vitest + Supertest test harness with baseline test suite for Auth, Complaints, and Predictions. |

---

## 2. Definition of the "50% Completion Milestone"

Moving from **0% to 50%** means establishing a **fully functional, end-to-end connected baseline (MVP)**:
- **Not static mockups:** Features must no longer rely solely on hardcoded frontend state.
- **Real Data Flow:** Data must flow cleanly from database / ML engine -> Node.js API -> React Frontend.
- **Predictive Intelligence:** Real models must execute inference on real inputs and return actionable predictions.
- **Role Isolation:** Every role defined in the system (`SUPER_ADMIN`, `CITY_OFFICER`, `DEPT_OFFICER`, `CITIZEN`, `DATA_ANALYST`) must have a functional workspace.

---

## 3. Careful Blueprint: AI & Machine Learning Pipeline

> [!IMPORTANT]
> **AI/ML Design Principles:**
> 1. **No Fake Accuracy / Hardcoded Metrics:** Predictions must be computed by actual trained algorithms.
> 2. **Dual Model Strategy:** 
>    - **Flagship Model:** Spatial-Temporal Waterlogging Risk Predictor.
>    - **Supporting Model:** Citizen Complaint NLP Auto-Categorization & Priority Scorer.
> 3. **Hybrid Architecture:** A lightweight Python microservice (`ml_service/` with FastAPI) for model training and high-performance inference, paired with a resilient Node.js fallback bridge.

```
                           +-------------------------------------+
                           |         React Frontend UI           |
                           |  (CityOpsAIPredictions / RiskMap /  |
                           |       Citizen ReportIssue)          |
                           +------------------+------------------+
                                              |
                                              | REST API (JSON / Cookies)
                                              v
                           +-------------------------------------+
                           |      Node.js / Express Backend      |
                           |       (Port 5000 /api/predictions)  |
                           +------------------+------------------+
                                              |
                     +------------------------+------------------------+
                     |                                                 |
                     v (HTTP Bridge)                                   v (Mongoose)
    +---------------------------------+              +---------------------------------+
    |   Python FastAPI (ml_service)   |              |         MongoDB Database        |
    |          (Port 8000)            |              |  - predictions collection       |
    |  - Waterlogging Risk (RF/XGB)   |              |  - zones collection             |
    |  - Complaint NLP (TF-IDF/SVC)   |              |  - complaints collection        |
    +---------------------------------+              +---------------------------------+
```

### 3.1. Model 1 (Flagship): Ahmedabad Waterlogging Risk Predictor

#### Prediction Objective:
Predict urban waterlogging risk level for municipal wards across Ahmedabad (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) based on rainfall intensity, drainage capacity, topography, and soil conditions.

#### Feature Matrix:
- `rainfall_mm_last_24h` (Float: 0.0 to 250.0 mm)
- `rainfall_forecast_next_6h` (Float: 0.0 to 100.0 mm)
- `zone_drainage_capacity_index` (Float: 0.1 to 1.0 — based on storm drain network density)
- `zone_elevation_m` (Float: 40.0 to 65.0 meters above sea level)
- `soil_saturation_index` (Float: 0.0 to 1.0)
- `historical_waterlogging_frequency` (Integer: past incidents count in ward)
- `hour_of_day` & `monsoon_season_flag` (Binary / Temporal features)

#### Target Class:
- `0: LOW` (Normal runoff, no intervention)
- `1: MEDIUM` (Localized ponding, monitor pumps)
- `2: HIGH` (Street inundation, deploy mobile suction pumps)
- `3: CRITICAL` (Severe waterlogging, issue public alert, divert traffic)

#### Algorithm & Training:
- **Baseline:** Random Forest Classifier & Gradient Boosting (`scikit-learn` / `xgboost`).
- **Validation:** 5-fold Stratified Cross-Validation on curated Ahmedabad historical monsoon dataset.
- **Exported Artifact:** `models/waterlogging_model.joblib` + `models/waterlogging_scaler.joblib`.

---

### 3.2. Model 2 (Supporting): Citizen Complaint NLP Classifier & Priority Scorer

#### Prediction Objective:
When a citizen enters a complaint title and description (e.g., *"Large pothole on SG Highway causing heavy traffic jam near flyover"*), automatically infer:
1. **Department / Category:** `Water Drainage`, `Roads & Pavement`, `Garbage & Sanitation`, `Street Lighting`, `Traffic & Encroachment`.
2. **Priority Score:** `LOW`, `MEDIUM`, `HIGH`, `EMERGENCY`.

#### Architecture:
- **Text Preprocessing:** Lowercasing, punctuation stripping, stopword removal, municipal domain slang handling (e.g., "khada", "paani", "kachra", "chokage").
- **Vectorization:** TF-IDF Vectorizer (ngram_range=(1, 2), max_features=3000).
- **Classifier:** Calibrated Linear Support Vector Classifier (LinearSVC) or Multinomial Naive Bayes.
- **Output:** Predicted category + Confidence score + Recommended priority.

---

### 3.3. API Contracts (Node.js <-> ML Microservice)

#### Endpoint 1: Waterlogging Prediction
- **Route:** `POST /predict/waterlogging`
- **Request Body:**
  ```json
  {
    "zone_name": "South Zone - Maninagar",
    "rainfall_mm": 68.5,
    "forecast_rainfall_mm": 35.0,
    "elevation_m": 48.2,
    "drainage_capacity": 0.62,
    "soil_saturation": 0.78
  }
  ```
- **Response Body:**
  ```json
  {
    "risk_level": "HIGH",
    "risk_score": 0.84,
    "action_required": "Deploy mobile dewatering pumps to Maninagar underpass",
    "factors": [
      { "name": "Rainfall Intensity", "impact": "High" },
      { "name": "Elevation", "impact": "Moderate (Low-lying)" }
    ],
    "timestamp": "2026-10-28T11:30:00Z"
  }
  ```

#### Endpoint 2: Complaint NLP Classification
- **Route:** `POST /predict/nlp/classify-complaint`
- **Request Body:**
  ```json
  {
    "title": "Drainage overflowing on main road",
    "description": "Sewage water is flooding the street near Mithakhali six roads for 2 days."
  }
  ```
- **Response Body:**
  ```json
  {
    "suggested_category": "Water Drainage",
    "suggested_department": "WATER_SEWAGE",
    "confidence": 0.93,
    "suggested_priority": "HIGH"
  }
  ```

---

## 4. Phase-Wise Roadmap: Step-by-Step Implementation

### Phase 1: Environment & Core Data Foundation (Ahmedabad Zones & Datasets)
**Goal:** Fill the empty database schemas and establish realistic, well-documented training datasets.

- [ ] **1.1 Implement `zoneModel.js`:**
  - Define fields: `zone_id`, `name`, `code` (`WEST`, `EAST`, `SOUTH`, `NORTH`, `CENTRAL`, `NEW_WEST`, `NORTH_WEST`), `wards` (array), `elevation_avg_m`, `drainage_capacity_score`, `coordinates` (GeoJSON polygon).
- [ ] **1.2 Create Seed Script `seedZones.js`:**
  - Populate the 7 Ahmedabad municipal zones with realistic coordinates and ward profiles (Navrangpura, Maninagar, Bodakdev, Bopal, Jamalpur, Naroda, Chandkheda).
- [ ] **1.3 Build Dataset Ingestion Scripts (`ml_service/data/`):**
  - Curate a clean, structured dataset: `ahmedabad_monsoon_waterlogging.csv` (1,500+ records covering monsoon seasons with meteorological & topological attributes).
  - Curate an urban complaint text dataset: `complaints_nlp_training.csv` (2,000+ labeled complaint samples across 5 core categories).

---

### Phase 2: Python ML Engine & Model Training (`ml_service`)
**Goal:** Train, validate, and serialize production-grade ML models and wrap them in a FastAPI service.

- [ ] **2.1 Setup `ml_service/` Directory & Environment:**
  - Requirements: `fastapi`, `uvicorn`, `scikit-learn`, `pandas`, `numpy`, `joblib`, `pydantic`.
- [ ] **2.2 Train Waterlogging Risk Model:**
  - Implement `ml_service/train_waterlogging.py`.
  - Train Random Forest + Gradient Boosting.
  - Log evaluation metrics: F1-score, Precision, Recall, Confusion Matrix.
  - Export serialized models to `ml_service/models/`.
- [ ] **2.3 Train Complaint NLP Model:**
  - Implement `ml_service/train_nlp.py`.
  - Train TF-IDF + LinearSVC pipeline.
  - Export vectorizer and model to `ml_service/models/`.
- [ ] **2.4 Expose FastAPI Inference Server:**
  - Implement `ml_service/main.py` with endpoints:
    - `GET /health`
    - `POST /predict/waterlogging`
    - `POST /predict/batch-zones` (predicts risk for all 7 zones at once)
    - `POST /predict/nlp/classify`
    - `GET /metrics/model-performance` (returns real F1-scores, accuracy, and confusion matrix for UI display)

---

### Phase 3: Node.js Backend Bridge & Prediction Persistence
**Goal:** Fill the 0-byte backend stubs and connect Express to the ML engine and database.

- [ ] **3.1 Implement `backend/models/predictionModel.js`:**
  - Schema: `zone_id`, `zone_name`, `model_type`, `risk_level`, `risk_score`, `input_features`, `generated_at`, `status` (`ACTIVE`, `RESOLVED`).
- [ ] **3.2 Implement `backend/services/predictionService.js`:**
  - HTTP client communicating with `http://localhost:8000`.
  - Built-in fallback rule-based engine in case the Python microservice is offline during grading/demonstration.
- [ ] **3.3 Implement `backend/controllers/predictionController.js` & `routes/predictionRoutes.js`:**
  - `GET /api/predictions/zones` — Get latest risk assessment for all zones.
  - `POST /api/predictions/predict-risk` — Real-time zone evaluation.
  - `POST /api/predictions/suggest-category` — NLP triage endpoint for citizen complaint form.
  - `GET /api/predictions/metrics` — Serve model performance metrics to Analyst & Admin dashboards.
- [ ] **3.4 Mount Routes in `backend/app.js`:**
  - Mount `/api/predictions` and `/api/zones`.

---

### Phase 4: Data Analyst Role & Dedicated Portal
**Goal:** Build out the missing Data Analyst role end-to-end (UI routes, navigation, and live data views).

- [ ] **4.1 Update `App.jsx` with Analyst Route Namespace:**
  - Add `/analyst` layout protected by `RoleGuard allowedRoles={['DATA_ANALYST', 'SUPER_ADMIN']}`.
  - Pages:
    - `/analyst/dashboard` (`AnalystDashboard.jsx`)
    - `/analyst/models` (`ModelPerformance.jsx`)
    - `/analyst/complaint-trends` (`ComplaintTrends.jsx`)
    - `/analyst/zone-risk` (`ZoneRiskAnalysis.jsx`)
- [ ] **4.2 Update `AdminSidebar.jsx` & Navigation:**
  - Add `analystMenuItems` with direct links to Model Metrics, Dataset Health, Zone Analytics, and Anomaly Detection.
- [ ] **4.3 Update `RoleBasedRedirect`:**
  - Ensure `user.role === 'DATA_ANALYST'` cleanly redirects to `/analyst/dashboard`.
- [ ] **4.4 Connect Model Performance Page to Live API:**
  - Wire `ModelPerformance.jsx` and `PredictionOverview.jsx` to `GET /api/predictions/metrics` instead of static demo charts.

---

### Phase 5: Dashboard Aggregations & Frontend UI Live Wiring
**Goal:** Replace hardcoded static stats with real MongoDB aggregations and connect AI features to citizen/officer pages.

- [ ] **5.1 Implement `backend/controllers/dashboardController.js` & `routes/dashboardRoutes.js`:**
  - Use MongoDB `$facet` aggregation on complaints collection:
    - Total complaints, pending count, in-progress count, resolved count.
    - Category breakdown, high-priority counts, recent activity logs.
- [ ] **5.2 Wire Frontend Dashboards to API:**
  - Wire `AdminDashboard.jsx` and `CityOpsDashboard.jsx` to `GET /api/dashboard/stats`.
- [ ] **5.3 Wire AI Predictions into Frontend:**
  - Connect `CityOpsAIPredictions.jsx` and `RiskMap.jsx` to `GET /api/predictions/zones`.
  - Connect citizen `ReportIssue.jsx` description field to `POST /api/predictions/suggest-category` (auto-select category and show confidence badge).
- [ ] **5.4 Clean Up 31 Zero-Byte Files:**
  - Implement necessary files (`zoneModel.js`, `predictionModel.js`, etc.) and delete redundant empty duplicates in `src/pages/predictions/`.

---

### Phase 6: Automated Testing & Verification Suite
**Goal:** Provide an automated testing framework to guarantee stability and prevent regressions.

- [ ] **6.1 Setup Backend Integration Tests (Supertest):**
  - Install `supertest` in `backend/`.
  - Write test suites:
    - `auth.test.js`: Register, login, role permissions.
    - `complaints.test.js`: Submission, status updates, officer assignment.
    - `predictions.test.js`: Prediction endpoint responses and schema validation.
- [ ] **6.2 Setup Frontend Unit / Smoke Tests (Vitest):**
  - Install `vitest` and `@testing-library/react`.
  - Add tests for route guards, navigation rendering, and complaint form validation.
- [ ] **6.3 Add npm test scripts:**
  - `"test": "vitest run"` in root.
  - `"test": "node --test"` or `"jest"` in `backend/`.

---

## 5. Milestone Progress Matrix

| Area | Starting (Audit) | After Phase 1 & 2 | After Phase 3 & 4 | Final Target (50% Milestone) |
| :--- | :---: | :---: | :---: | :---: |
| **AI / ML Engine** | **0%** | 30% (Models trained & FastAPI ready) | 45% (Node bridge & DB wired) | **50% (Live UI predictions)** |
| **Data Analyst Role** | **0%** | 10% (Routes planned) | 40% (Portal & Nav active) | **50% (Live metrics & views)** |
| **Database & Zone Stubs** | **0%** | 35% (Zone schema & seed) | 50% (CRUD & GeoJSON active) | **50% (Fully populated)** |
| **Dashboard API Engine** | **0%** | 15% (Aggregations designed) | 40% (Endpoints mounted) | **50% (Live Admin & City Ops)** |
| **Automated Testing** | **0%** | 10% (Harness installed) | 35% (API tests written) | **50% (Core suite passing)** |
| **Overall Project Completion** | **57.5%** | **63.0%** | **70.5%** | **75.0%+** |

---

## 6. Execution Order & Next Steps

1. **Step 1:** Review and approve this `planning.md` architecture.
2. **Step 2:** Execute **Phase 1** (Create `zoneModel.js`, seed Ahmedabad zones, prepare structured training CSVs).
3. **Step 3:** Execute **Phase 2** (Create `ml_service/`, train Waterlogging & NLP models, verify metrics).
4. **Step 4:** Execute **Phase 3** (Fill 0-byte prediction files in Node.js backend, test end-to-end API).
5. **Step 5:** Execute **Phase 4 & 5** (Build Data Analyst portal, wire live AI predictions to Leaflet RiskMap & Citizen Report Issue).
6. **Step 6:** Execute **Phase 6** (Run automated test suite and finalize documentation).

