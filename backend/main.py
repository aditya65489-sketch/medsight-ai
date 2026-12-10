import io
import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import pandas as pd
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

load_dotenv()

from data.generate_data import generate_dataset
from ml.billing_model import predict_billing, train_billing_model
from services.analytics import (
    get_disease_dashboard,
    get_filter_options,
    get_performance_dashboard,
)
from services.ai_chat import ask_hospital_ai

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "hospital_data.csv")
REQUIRED_COLUMNS = {
    "Patient ID", "Patient Name", "Gender", "Age",
    "Disease Name", "Department", "Admission Date", "Billing Amount", "District"
}

app_state = {"df": None}


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.path.exists(DATA_PATH):
        generate_dataset(1000, DATA_PATH)
    df = pd.read_csv(DATA_PATH)
    app_state["df"] = df
    train_billing_model(df)
    yield


app = FastAPI(title="MedSight AI Healthcare Analytics API", lifespan=lifespan)

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictionRequest(BaseModel):
    age: int
    gender: str
    disease: str
    department: str
    district: str


class ChatRequest(BaseModel):
    question: str


@app.get("/api/health")
def health_check():
    return {"status": "ok", "rows_loaded": len(app_state["df"])}


@app.get("/api/filters")
def filters():
    return get_filter_options(app_state["df"])


@app.get("/api/performance")
def performance(
    district: str | None = Query(default="All"),
    department: str | None = Query(default="All"),
    gender: str | None = Query(default="All"),
):
    return get_performance_dashboard(app_state["df"], district, department, gender)


@app.get("/api/diseases")
def diseases(
    search: str | None = Query(default=None),
    disease: str | None = Query(default="All"),
    department: str | None = Query(default="All"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=15, ge=1, le=100),
):
    return get_disease_dashboard(app_state["df"], search, disease, department, page, limit)


@app.post("/api/predict")
def predict(req: PredictionRequest):
    return predict_billing(req.age, req.gender, req.disease, req.department, req.district)


@app.post("/api/chat")
def chat_with_data(req: ChatRequest):
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    try:
        return ask_hospital_ai(app_state["df"], req.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {e}")


@app.post("/api/upload")
async def upload_dataset(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        if file.filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(contents))
        elif file.filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Upload a .csv or .xlsx file.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {e}")

    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing required columns: {sorted(missing)}")

    df = df.drop_duplicates().dropna(subset=["Patient ID", "Billing Amount", "Age"])
    app_state["df"] = df
    metrics = train_billing_model(df)
    return {"message": "Dataset uploaded and ML model retrained.", "rows": len(df), "model_metrics": metrics}


@app.get("/api/export/csv")
def export_csv():
    stream = io.StringIO()
    app_state["df"].to_csv(stream, index=False)
    stream.seek(0)
    return StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=medsight_hospital_report.csv"},
    )
