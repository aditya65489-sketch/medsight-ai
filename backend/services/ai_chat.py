import json
import os
import pandas as pd
from google import genai
from google.genai import types


def _build_dataset_context(df: pd.DataFrame) -> str:
    dept_summary = (
        df.groupby("Department")
        .agg(
            patients=("Patient ID", "count"),
            total_revenue=("Billing Amount", "sum"),
            avg_bill=("Billing Amount", "mean"),
        )
        .round(2)
        .reset_index()
        .to_dict(orient="records")
    )

    disease_summary = (
        df.groupby("Disease Name")
        .agg(
            patients=("Patient ID", "count"),
            avg_bill=("Billing Amount", "mean"),
            avg_age=("Age", "mean"),
        )
        .round(2)
        .reset_index()
        .to_dict(orient="records")
    )

    district_summary = (
        df.groupby("District")
        .agg(
            patients=("Patient ID", "count"),
            total_revenue=("Billing Amount", "sum"),
        )
        .round(2)
        .reset_index()
        .to_dict(orient="records")
    )

    gender_counts = df["Gender"].value_counts().to_dict()

    district_disease = (
        df.groupby(["District", "Disease Name"])["Patient ID"]
        .count()
        .reset_index(name="cases")
        .sort_values("cases", ascending=False)
        .head(20)
        .to_dict(orient="records")
    )

    context = {
        "overall": {
            "total_patients": int(df["Patient ID"].nunique()),
            "total_records": int(len(df)),
            "total_revenue": round(float(df["Billing Amount"].sum()), 2),
            "average_bill": round(float(df["Billing Amount"].mean()), 2),
            "average_age": round(float(df["Age"].mean()), 2),
            "gender_distribution": gender_counts,
        },
        "by_department": dept_summary,
        "by_disease": disease_summary,
        "by_district": district_summary,
        "top_district_disease_pairs": district_disease,
    }
    return json.dumps(context, indent=2)


def ask_hospital_ai(df: pd.DataFrame, question: str) -> dict:
    api_key = os.getenv("GEMINI_API_KEY")
    model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    if not api_key or api_key == "your_api_key_here":
        return {
            "answer": (
                "GEMINI_API_KEY is not configured yet. Add your key to backend/.env "
                "and restart the server to enable AI insights."
            ),
            "model": "unconfigured",
        }

    data_context = _build_dataset_context(df)

    system_instruction = (
        "You are MedSight AI, a concise healthcare analytics copilot. "
        "Answer the user's question using ONLY the provided hospital dataset summary. "
        "Quote exact numbers and format currency clearly (e.g., ₹ or INR). "
        "If the summary does not contain enough detail to answer, state that clearly "
        "instead of guessing. Keep answers structured, brief, and actionable."
    )

    prompt = f"""HOSPITAL DATASET SUMMARY:
{data_context}

USER QUESTION:
{question}
"""

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2,
            max_output_tokens=500,
        ),
    )

    return {
        "answer": response.text,
        "model": model_name,
    }
