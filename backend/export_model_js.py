"""Export lg_churn_model.pkl, preprocessors, and dataset stats to frontend/js/model_data.js."""

from __future__ import annotations

import json
import pickle
from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
DATA_PATH = BASE_DIR / "churn.csv"
MODEL_CANDIDATES = [BASE_DIR / "lg_churn_model.pkl", BASE_DIR / "01_lg_churn_model.pkl"]
OUTPUT_JS_PATH = PROJECT_ROOT / "frontend" / "js" / "model_data.js"

FEATURE_COLS = [
    "gender",
    "SeniorCitizen",
    "Partner",
    "Dependents",
    "tenure",
    "PhoneService",
    "MultipleLines",
    "Contract",
    "TotalCharges",
]
CATEGORICAL_COLS = [
    "gender",
    "Partner",
    "Dependents",
    "PhoneService",
    "MultipleLines",
    "Contract",
]
FEATURE_LABELS = {
    "gender": "Gender",
    "SeniorCitizen": "Senior Citizen",
    "Partner": "Has Partner",
    "Dependents": "Has Dependents",
    "tenure": "Tenure (Months)",
    "PhoneService": "Phone Service",
    "MultipleLines": "Multiple Lines",
    "Contract": "Contract Type",
    "TotalCharges": "Total Charges ($)",
}


def build_model_bundle() -> dict:
    model_path = next((p for p in MODEL_CANDIDATES if p.exists()), None)
    if model_path is None:
        raise FileNotFoundError("Could not find lg_churn_model.pkl or 01_lg_churn_model.pkl")

    with open(model_path, "rb") as f:
        model = pickle.load(f)

    raw_df = pd.read_csv(DATA_PATH)
    df = raw_df[FEATURE_COLS + ["Churn"]].copy()

    encoders: dict[str, LabelEncoder] = {}
    for col in CATEGORICAL_COLS + ["Churn"]:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col].astype(str)).astype(int)
        encoders[col] = le

    x = df.drop("Churn", axis=1)
    y = df["Churn"]

    x_train, x_test, y_train, y_test = train_test_split(
        x, y, test_size=0.2, random_state=42
    )
    x_train = x_train.copy()
    x_test = x_test.copy()
    x_train["TotalCharges"] = pd.to_numeric(x_train["TotalCharges"], errors="coerce")
    x_test["TotalCharges"] = pd.to_numeric(x_test["TotalCharges"], errors="coerce")

    train_mean = float(x_train["TotalCharges"].mean())
    x_train["TotalCharges"] = x_train["TotalCharges"].fillna(train_mean)
    x_test["TotalCharges"] = x_test["TotalCharges"].fillna(train_mean)

    scaler = StandardScaler()
    scaler.fit(x_train)
    test_accuracy = float(model.score(scaler.transform(x_test), y_test))

    raw_charges = pd.to_numeric(raw_df["TotalCharges"], errors="coerce").dropna()
    churn_binary = (raw_df["Churn"] == "Yes").astype(int)
    contract_rates = (
        raw_df.assign(churn_flag=churn_binary)
        .groupby("Contract")["churn_flag"]
        .agg(["count", "mean"])
        .to_dict(orient="index")
    )

    encoding_maps = {
        col: {cls: int(idx) for idx, cls in enumerate(encoders[col].classes_)}
        for col in CATEGORICAL_COLS
    }

    return {
        "model_type": type(model).__name__,
        "model_file": model_path.name,
        "features": FEATURE_COLS,
        "feature_labels": FEATURE_LABELS,
        "categorical_cols": CATEGORICAL_COLS,
        "encodings": encoding_maps,
        "scaler_mean": [float(v) for v in scaler.mean_],
        "scaler_scale": [float(v) for v in scaler.scale_],
        "coefficients": [float(v) for v in model.coef_[0]],
        "intercept": float(model.intercept_[0]),
        "stats": {
            "total_customers": int(len(raw_df)),
            "churn_count": int(churn_binary.sum()),
            "retained_count": int((1 - churn_binary).sum()),
            "churn_rate": round(float(churn_binary.mean() * 100), 2),
            "avg_tenure": round(float(raw_df["tenure"].mean()), 1),
            "avg_total_charges": round(float(raw_charges.mean()), 2),
            "model_accuracy": round(test_accuracy * 100, 2),
            "model_file": model_path.name,
            "contract_breakdown": [
                {
                    "contract": contract,
                    "customers": int(vals["count"]),
                    "churn_rate": round(float(vals["mean"] * 100), 1),
                }
                for contract, vals in contract_rates.items()
            ],
        },
    }


def main() -> None:
    bundle = build_model_bundle()
    OUTPUT_JS_PATH.parent.mkdir(parents=True, exist_ok=True)
    js_content = (
        "// Auto-generated from backend/lg_churn_model.pkl and backend/churn.csv\n"
        "// Run `python backend/export_model_js.py` to regenerate after retraining.\n"
        f"window.CHURN_MODEL_DATA = {json.dumps(bundle, indent=2)};\n"
    )
    OUTPUT_JS_PATH.write_text(js_content, encoding="utf-8")
    print(f"Exported model bundle to {OUTPUT_JS_PATH}")


if __name__ == "__main__":
    main()
