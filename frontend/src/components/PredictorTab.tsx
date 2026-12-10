"use client";


import { useState } from "react";
import { Calculator, CheckCircle2 } from "lucide-react";
import { predictBilling } from "@/lib/api";

interface Props {
  filters: { districts: string[]; departments: string[]; genders: string[]; diseases: string[] };
}

export default function PredictorTab({ filters }: Props) {
  const [form, setForm] = useState({
    age: 45,
    gender: filters.genders[0] || "Female",
    disease: filters.diseases[0] || "Hypertension",
    department: filters.departments[0] || "Cardiology",
    district: filters.districts[0] || "Patna",
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await predictBilling(form);
      setResult(res);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Calculator className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-800">ML Treatment Cost Estimator</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">Patient Age</label>
            <input
              type="number"
              min={1}
              max={100}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {filters.genders.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">Department</label>
          <select
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {filters.departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">Diagnosed Disease</label>
          <select
            value={form.disease}
            onChange={(e) => setForm({ ...form, disease: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {filters.diseases.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">District</label>
          <select
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {filters.districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition"
        >
          {loading ? "Predicting..." : "Estimate Billing Amount"}
        </button>
      </form>

      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-sm flex flex-col justify-center">
        {!result ? (
          <p className="text-slate-400 text-sm text-center">
            Fill in patient parameters and run the RandomForest model to estimate expected treatment cost.
          </p>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase">
              <CheckCircle2 className="w-4 h-4" /> RandomForest Prediction Ready
            </div>
            <div>
              <p className="text-slate-400 text-xs">Estimated Treatment Bill</p>
              <p className="text-4xl font-bold mt-1">
                ₹{Number(result.predicted_billing).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800 border border-slate-700 text-sm">
              <p className="text-slate-400 text-xs mb-1">Expected Range (±10%)</p>
              <p className="font-semibold">
                ₹{Number(result.confidence_range.low).toLocaleString("en-IN")} – ₹
                {Number(result.confidence_range.high).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800">
              <div>R² Score: <span className="text-white font-semibold">{result.model_metrics.r2_score}</span></div>
              <div>MAE: <span className="text-white font-semibold">₹{result.model_metrics.mae}</span></div>
              <div>Rows: <span className="text-white font-semibold">{result.model_metrics.training_rows}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
