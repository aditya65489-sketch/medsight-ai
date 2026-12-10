# MedSight AI — Healthcare Analytics & ML Dashboard

Full-stack AI-powered healthcare analytics platform built with **Next.js (App Router)**, **Tailwind CSS**, **Recharts**, **Python FastAPI**, **Pandas**, **Scikit-learn**, and **Gemini AI (`google-genai`)**.

## Features
- **Hospital Performance Dashboard:** Live KPIs (Total Revenue, Average Bill, Total Patients, Average Age), Department-wise Patients & Revenue, Gender & Age Group distribution, Top Diseases, global slicers, and auto-generated insights.
- **Disease Analysis Dashboard:** Disease frequency visualization, live patient search, and paginated Patient Disease Details table.
- **AI Billing Predictor:** Scikit-learn `RandomForestRegressor` estimating treatment billing cost with ±10% confidence range and live model metrics ($R^2$, MAE).
- **Ask MedSight AI Copilot:** Natural-language Q&A grounded in live Pandas aggregations via Gemini.
- **Data Upload & Export:** Upload custom `.csv` / `.xlsx` datasets (auto-retrains the ML model), export `.csv`, or print/save PDF.

## Quick Start (Local)

### 1. Start the Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Add your GEMINI_API_KEY in backend/.env
fastapi dev main.py
```
Backend runs at `http://127.0.0.1:8000` (Swagger UI at `http://127.0.0.1:8000/docs`).

### 2. Start the Frontend (Next.js)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`.
