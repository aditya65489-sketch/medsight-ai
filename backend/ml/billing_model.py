import os
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

MODEL_PATH = os.path.join(os.path.dirname(__file__), "billing_model.joblib")
FEATURES = ["Age", "Gender", "Disease Name", "Department", "District"]
TARGET = "Billing Amount"


def train_billing_model(df: pd.DataFrame) -> dict:
    clean_df = df.dropna(subset=FEATURES + [TARGET]).copy()
    X = clean_df[FEATURES]
    y = clean_df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    categorical_cols = ["Gender", "Disease Name", "Department", "District"]
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols),
            ("num", "passthrough", ["Age"]),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("regressor", RandomForestRegressor(n_estimators=120, max_depth=12, random_state=42)),
        ]
    )

    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)

    metrics = {
        "r2_score": round(float(r2_score(y_test, preds)), 3),
        "mae": round(float(mean_absolute_error(y_test, preds)), 2),
        "training_rows": len(clean_df),
    }

    joblib.dump({"pipeline": pipeline, "metrics": metrics}, MODEL_PATH)
    return metrics


def predict_billing(age: int, gender: str, disease: str, department: str, district: str) -> dict:
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError("Billing model not trained yet.")

    artifact = joblib.load(MODEL_PATH)
    pipeline = artifact["pipeline"]
    metrics = artifact["metrics"]

    input_df = pd.DataFrame([{
        "Age": age,
        "Gender": gender,
        "Disease Name": disease,
        "Department": department,
        "District": district,
    }])

    predicted_bill = float(pipeline.predict(input_df)[0])
    low_est = round(predicted_bill * 0.90, 2)
    high_est = round(predicted_bill * 1.10, 2)

    return {
        "predicted_billing": round(predicted_bill, 2),
        "confidence_range": {"low": low_est, "high": high_est},
        "model_metrics": metrics,
    }
