import os
import json
import joblib
import pandas as pd
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
METRICS_PATH = os.path.join(ARTIFACTS_DIR, "metrics.json")
WL_MODEL_PATH = os.path.join(ARTIFACTS_DIR, "waterlogging_model.joblib")
CAT_MODEL_PATH = os.path.join(ARTIFACTS_DIR, "complaint_category_model.joblib")
PRIO_MODEL_PATH = os.path.join(ARTIFACTS_DIR, "complaint_priority_model.joblib")

# Global model containers
models = {
    "waterlogging": None,
    "complaint_category": None,
    "complaint_priority": None,
    "metrics": None
}

def load_or_train_models():
    """Ensure artifacts exist; train if missing, then load into memory."""
    if not (os.path.exists(WL_MODEL_PATH) and os.path.exists(CAT_MODEL_PATH) and os.path.exists(PRIO_MODEL_PATH) and os.path.exists(METRICS_PATH)):
        print("[Startup] Missing model artifacts. Running train_models.py automatically...")
        try:
            from train_models import main as run_training
            run_training()
        except Exception as err:
            print(f"[Startup Warning] Could not execute train_models: {err}")

    try:
        if os.path.exists(WL_MODEL_PATH):
            models["waterlogging"] = joblib.load(WL_MODEL_PATH)
        if os.path.exists(CAT_MODEL_PATH):
            models["complaint_category"] = joblib.load(CAT_MODEL_PATH)
        if os.path.exists(PRIO_MODEL_PATH):
            models["complaint_priority"] = joblib.load(PRIO_MODEL_PATH)
        if os.path.exists(METRICS_PATH):
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                models["metrics"] = json.load(f)
        print("[Startup] ML models and metrics initialization check completed.")
    except Exception as e:
        print(f"[Startup Error] Failed loading models: {e}")

app = FastAPI(
    title="UrbanPulse AI — ML Inference Engine",
    description="Microservice providing municipal risk predictions and complaint NLP triage for Ahmedabad.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    load_or_train_models()

# ----------------- Request / Response Schemas -----------------

class WaterloggingRequest(BaseModel):
    zone_name: str = Field(..., example="South")
    rainfall_24h_mm: float = Field(..., ge=0.0, example=85.5)
    forecast_6h_mm: float = Field(..., ge=0.0, example=35.0)
    elevation_m: float = Field(..., example=46.5)
    drainage_index: float = Field(..., ge=0.0, le=1.0, example=0.35)
    soil_saturation: float = Field(..., ge=0.0, le=1.0, example=0.82)
    historical_flood_freq: int = Field(..., ge=0, example=15)

class WaterloggingResponse(BaseModel):
    risk_level: str
    risk_score: float
    confidence: float
    recommendation: str
    source: str = "ml_model"

class ComplaintNLPRequest(BaseModel):
    title: str = Field(..., example="Drainage overflowing under railway underpass")
    description: Optional[str] = Field(default="", example="Water accumulated up to knee height near Maninagar. Vehicles unable to pass.")

class ComplaintNLPResponse(BaseModel):
    predicted_category: str
    predicted_priority: str
    confidence: float
    source: str = "ml_model"

# ----------------- API Endpoints -----------------

@app.get("/health")
def health_check():
    models_ready = all(v is not None for v in [models["waterlogging"], models["complaint_category"], models["complaint_priority"]])
    return {
        "status": "healthy",
        "service": "UrbanPulse AI ML Engine",
        "version": "1.0.0",
        "models_loaded": models_ready
    }

@app.post("/predict/waterlogging", response_model=WaterloggingResponse)
def predict_waterlogging(payload: WaterloggingRequest):
    pipeline = models.get("waterlogging")
    if not pipeline:
        raise HTTPException(status_code=503, detail="Waterlogging model not loaded.")

    input_df = pd.DataFrame([{
        "zone_name": payload.zone_name,
        "rainfall_24h_mm": payload.rainfall_24h_mm,
        "forecast_6h_mm": payload.forecast_6h_mm,
        "elevation_m": payload.elevation_m,
        "drainage_index": payload.drainage_index,
        "soil_saturation": payload.soil_saturation,
        "historical_flood_freq": payload.historical_flood_freq
    }])

    try:
        predicted_level = pipeline.predict(input_df)[0]
        probabilities = pipeline.predict_proba(input_df)[0]
        classes = list(pipeline.classes_)
        pred_idx = classes.index(predicted_level)
        confidence = float(probabilities[pred_idx])

        # Compute continuous risk score (0.0 to 1.0)
        risk_weights = {"LOW": 0.15, "MEDIUM": 0.45, "HIGH": 0.75, "CRITICAL": 0.95}
        expected_score = sum(probabilities[classes.index(c)] * risk_weights.get(c, 0.5) for c in classes)

        # Generate actionable municipal recommendation
        if predicted_level == "CRITICAL":
            recommendation = (
                f"Emergency Red Alert: Severe waterlogging imminent in {payload.zone_name} Zone. "
                "Deploy heavy-duty dewatering pumps to underpasses, barricade inundated roads, and dispatch flood response teams."
            )
        elif predicted_level == "HIGH":
            recommendation = (
                f"Orange Alert: Elevated waterlogging risk in low-lying sections of {payload.zone_name} Zone. "
                "Stage mobile suction units, inspect stormwater drainage gratings, and issue commuter traffic advisories."
            )
        elif predicted_level == "MEDIUM":
            recommendation = (
                f"Yellow Advisory: Moderate ponding anticipated in {payload.zone_name} Zone. "
                "Keep municipal field crews on standby and monitor underpass drainage sensors."
            )
        else:
            recommendation = (
                f"Normal Conditions: Stormwater runoff within standard capacity for {payload.zone_name} Zone. "
                "Routine monitoring in effect."
            )

        return WaterloggingResponse(
            risk_level=predicted_level,
            risk_score=round(float(expected_score), 4),
            confidence=round(confidence, 4),
            recommendation=recommendation,
            source="ml_model"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@app.post("/predict/nlp/classify", response_model=ComplaintNLPResponse)
def classify_complaint(payload: ComplaintNLPRequest):
    cat_model = models.get("complaint_category")
    prio_model = models.get("complaint_priority")

    if not cat_model or not prio_model:
        raise HTTPException(status_code=503, detail="NLP triage models not loaded.")

    combined_text = f"{payload.title} {payload.description}".strip()
    if not combined_text:
        raise HTTPException(status_code=400, detail="Title and description cannot both be empty.")

    try:
        # Category inference
        pred_cat = cat_model.predict([combined_text])[0]
        cat_probs = cat_model.predict_proba([combined_text])[0]
        cat_classes = list(cat_model.classes_)
        cat_confidence = float(cat_probs[cat_classes.index(pred_cat)])

        # Priority inference
        pred_prio = prio_model.predict([combined_text])[0]
        prio_probs = prio_model.predict_proba([combined_text])[0]
        prio_classes = list(prio_model.classes_)
        prio_confidence = float(prio_probs[prio_classes.index(pred_prio)])

        # Overall confidence is weighted combination
        overall_confidence = round((cat_confidence * 0.6 + prio_confidence * 0.4), 4)

        return ComplaintNLPResponse(
            predicted_category=pred_cat,
            predicted_priority=pred_prio,
            confidence=overall_confidence,
            source="ml_model"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"NLP triage error: {str(e)}")

@app.get("/metrics/model-performance")
def get_model_metrics():
    if not models["metrics"] and os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            models["metrics"] = json.load(f)

    if not models["metrics"]:
        raise HTTPException(status_code=404, detail="Metrics file not available.")

    return models["metrics"]

@app.post("/retrain")
def retrain_models():
    """Trigger model training, reload .joblib models into memory, and return updated metrics."""
    try:
        from train_models import main as run_training
        run_training()

        # Reload all serialized models and evaluation metrics into memory
        models["waterlogging"] = joblib.load(WL_MODEL_PATH)
        models["complaint_category"] = joblib.load(CAT_MODEL_PATH)
        models["complaint_priority"] = joblib.load(PRIO_MODEL_PATH)
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            models["metrics"] = json.load(f)

        return {
            "status": "success",
            "message": "All ML models successfully retrained and reloaded into memory.",
            "metrics": models["metrics"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Retraining failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
