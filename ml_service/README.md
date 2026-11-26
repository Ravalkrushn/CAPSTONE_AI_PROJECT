# UrbanPulse AI — Python AI/ML Engine (`ml_service/`)

High-performance Machine Learning microservice for UrbanPulse AI smart city platform (Ahmedabad municipal zones).

## Features
1. **Waterlogging Risk Prediction:** Multi-factor spatial-topological Random Forest classifier predicting flood risk levels (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) with confidence scores and municipal recommendations.
2. **Citizen Complaint NLP Triage:** Dual-head TF-IDF + Multinomial Logistic Regression pipeline predicting issue category (Water Drainage, Roads & Pavement, Garbage & Sanitation, Street Lighting, Traffic & Encroachment) and priority score (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
3. **Model Performance Auditing:** Automated evaluation reporting weighted precision, recall, F1-score, and confusion matrices.

## Directory Structure
```
ml_service/
├── artifacts/                  # Serialized .joblib models & metrics.json
│   ├── waterlogging_model.joblib
│   ├── complaint_category_model.joblib
│   ├── complaint_priority_model.joblib
│   └── metrics.json
├── data/                       # Ahmedabad municipal datasets
│   ├── ahmedabad_waterlogging.csv
│   └── ahmedabad_complaints_nlp.csv
├── generate_data.py            # Dataset generator (Ahmedabad wards & patterns)
├── train_models.py             # Pipeline training & artifact serialization
├── main.py                     # FastAPI REST API server (port 8000)
├── requirements.txt            # Python dependencies
└── README.md
```

## Running the ML Engine
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Train models and generate artifacts
python train_models.py

# 3. Start FastAPI server on port 8000
python main.py
# Or using uvicorn:
uvicorn main:app --host 0.0.0.0 --port 8000
```

## API Contracts
- `GET /health` -> `{ "status": "healthy", "service": "UrbanPulse AI ML Engine", "version": "1.0.0", "models_loaded": true }`
- `POST /predict/waterlogging` -> `{ "risk_level", "risk_score", "confidence", "recommendation", "source": "ml_model" }`
- `POST /predict/nlp/classify` -> `{ "predicted_category", "predicted_priority", "confidence", "source": "ml_model" }`
- `GET /metrics/model-performance` -> `{ "status": "success", "waterlogging_prediction": {...}, "complaint_nlp_triage": {...} }`

