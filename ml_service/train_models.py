import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

def train_waterlogging_model():
    print("[1/2] Training Waterlogging Risk Prediction Model...")
    data_path = os.path.join(DATA_DIR, "ahmedabad_waterlogging.csv")
    if not os.path.exists(data_path):
        from generate_data import generate_waterlogging_data
        generate_waterlogging_data(data_path)

    df = pd.read_csv(data_path)
    
    feature_cols = [
        "zone_name", "rainfall_24h_mm", "forecast_6h_mm", "elevation_m",
        "drainage_index", "soil_saturation", "historical_flood_freq"
    ]
    target_col = "risk_level"

    X = df[feature_cols]
    y = df[target_col]

    categorical_features = ["zone_name"]
    numerical_features = [
        "rainfall_24h_mm", "forecast_6h_mm", "elevation_m",
        "drainage_index", "soil_saturation", "historical_flood_freq"
    ]

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
            ("num", StandardScaler(), numerical_features)
        ]
    )

    clf = RandomForestClassifier(
        n_estimators=120,
        max_depth=12,
        random_state=42,
        class_weight="balanced"
    )

    pipeline = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("classifier", clf)
    ])

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)

    classes = sorted(list(y.unique()))
    acc = accuracy_score(y_test, y_pred)
    prec, rec, f1, _ = precision_recall_fscore_support(y_test, y_pred, average="weighted", zero_division=0)
    cm = confusion_matrix(y_test, y_pred, labels=classes)

    model_path = os.path.join(ARTIFACTS_DIR, "waterlogging_model.joblib")
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    joblib.dump(pipeline, model_path)
    print(f" -> Waterlogging model saved to {model_path}")
    print(f" -> Accuracy: {acc:.4f}, Weighted F1: {f1:.4f}")

    return {
        "model_name": "Ahmedabad Waterlogging Risk Predictor",
        "algorithm": "RandomForestClassifier with ColumnTransformer Preprocessing",
        "dataset_rows": len(df),
        "test_samples": len(y_test),
        "classes": classes,
        "metrics": {
            "accuracy": round(float(acc), 4),
            "precision": round(float(prec), 4),
            "recall": round(float(rec), 4),
            "f1_score": round(float(f1), 4),
            "confusion_matrix": cm.tolist()
        }
    }

def train_complaint_nlp_models():
    print("[2/2] Training Citizen Complaint NLP Triage Models...")
    data_path = os.path.join(DATA_DIR, "ahmedabad_complaints_nlp.csv")
    if not os.path.exists(data_path):
        from generate_data import generate_complaints_data
        generate_complaints_data(data_path)

    df = pd.read_csv(data_path)
    df["full_text"] = df["title"].fillna("") + " " + df["description"].fillna("")

    X = df["full_text"]
    y_cat = df["category"]
    y_prio = df["priority"]

    # Category Pipeline
    cat_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(max_features=5000, ngram_range=(1, 2), stop_words="english")),
        ("clf", LogisticRegression(max_iter=1000, C=1.5, random_state=42, class_weight="balanced"))
    ])

    X_train_c, X_test_c, yc_train, yc_test = train_test_split(
        X, y_cat, test_size=0.2, random_state=42, stratify=y_cat
    )
    cat_pipeline.fit(X_train_c, yc_train)
    yc_pred = cat_pipeline.predict(X_test_c)

    cat_classes = sorted(list(y_cat.unique()))
    acc_c = accuracy_score(yc_test, yc_pred)
    prec_c, rec_c, f1_c, _ = precision_recall_fscore_support(yc_test, yc_pred, average="weighted", zero_division=0)
    cm_c = confusion_matrix(yc_test, yc_pred, labels=cat_classes)

    cat_model_path = os.path.join(ARTIFACTS_DIR, "complaint_category_model.joblib")
    joblib.dump(cat_pipeline, cat_model_path)
    print(f" -> Category model saved to {cat_model_path}")
    print(f" -> Category Accuracy: {acc_c:.4f}, F1: {f1_c:.4f}")

    # Priority Pipeline
    prio_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(max_features=5000, ngram_range=(1, 2), stop_words="english")),
        ("clf", LogisticRegression(max_iter=1000, C=1.5, random_state=42, class_weight="balanced"))
    ])

    X_train_p, X_test_p, yp_train, yp_test = train_test_split(
        X, y_prio, test_size=0.2, random_state=42, stratify=y_prio
    )
    prio_pipeline.fit(X_train_p, yp_train)
    yp_pred = prio_pipeline.predict(X_test_p)

    prio_classes = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    acc_p = accuracy_score(yp_test, yp_pred)
    prec_p, rec_p, f1_p, _ = precision_recall_fscore_support(yp_test, yp_pred, average="weighted", zero_division=0)
    cm_p = confusion_matrix(yp_test, yp_pred, labels=prio_classes)

    prio_model_path = os.path.join(ARTIFACTS_DIR, "complaint_priority_model.joblib")
    joblib.dump(prio_pipeline, prio_model_path)
    print(f" -> Priority model saved to {prio_model_path}")
    print(f" -> Priority Accuracy: {acc_p:.4f}, F1: {f1_p:.4f}")

    return {
        "category_model": {
            "model_name": "Complaint Category NLP Classifier",
            "algorithm": "TF-IDF Vectorizer + Multinomial Logistic Regression",
            "dataset_rows": len(df),
            "test_samples": len(yc_test),
            "classes": cat_classes,
            "metrics": {
                "accuracy": round(float(acc_c), 4),
                "precision": round(float(prec_c), 4),
                "recall": round(float(rec_c), 4),
                "f1_score": round(float(f1_c), 4),
                "confusion_matrix": cm_c.tolist()
            }
        },
        "priority_model": {
            "model_name": "Complaint Priority NLP Classifier",
            "algorithm": "TF-IDF Vectorizer + Multinomial Logistic Regression",
            "dataset_rows": len(df),
            "test_samples": len(yp_test),
            "classes": prio_classes,
            "metrics": {
                "accuracy": round(float(acc_p), 4),
                "precision": round(float(prec_p), 4),
                "recall": round(float(rec_p), 4),
                "f1_score": round(float(f1_p), 4),
                "confusion_matrix": cm_p.tolist()
            }
        }
    }

def main():
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    wl_metrics = train_waterlogging_model()
    nlp_metrics = train_complaint_nlp_models()

    all_metrics = {
        "status": "success",
        "generated_at": pd.Timestamp.utcnow().isoformat(),
        "waterlogging_prediction": wl_metrics,
        "complaint_nlp_triage": nlp_metrics
    }

    metrics_file = os.path.join(ARTIFACTS_DIR, "metrics.json")
    with open(metrics_file, "w", encoding="utf-8") as f:
        json.dump(all_metrics, f, indent=2)
    print(f"\nAll models trained successfully. Metrics saved to {metrics_file}")

if __name__ == "__main__":
    main()

