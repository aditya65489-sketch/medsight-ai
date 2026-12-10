"use client";

import { useEffect, useState } from "react";
import { Activity, BarChart3, Stethoscope, Calculator, Sparkles, Upload, Download, Printer } from "lucide-react";
import { fetchFilters, uploadDataset } from "@/lib/api";
import PerformanceTab from "@/components/PerformanceTab";
import DiseaseTab from "@/components/DiseaseTab";
import PredictorTab from "@/components/PredictorTab";
import AiChatDrawer from "@/components/AiChatDrawer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"performance" | "disease" | "predictor">("performance");
  const [filters, setFilters] = useState({ districts: [], departments: [], genders: [], diseases: [] });
  const [chatOpen, setChatOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  useEffect(() => {
    fetchFilters().then(setFilters);
  }, [refreshKey]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus("Uploading & retraining ML model...");
    try {
      const res = await uploadDataset(file);
      setUploadStatus(`Loaded ${res.rows} rows (R²: ${res.model_metrics.r2_score})`);
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setUploadStatus(`Error: ${err.message}`);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600 text-white">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">MedSight AI</h1>
              <p className="text-xs text-slate-500">Healthcare Analytics & ML Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-3 print:hidden">
            <a
              href={`${API_URL}/api/export/csv`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold"
            >
              <Download className="w-4 h-4 text-slate-600" />
              Export CSV
            </a>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              Save PDF
            </button>

            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold">
              <Upload className="w-4 h-4 text-slate-600" />
              Upload CSV/Excel
              <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
            >
              <Sparkles className="w-4 h-4" /> Ask AI Copilot
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 flex gap-6 text-sm font-semibold border-t border-slate-100 print:hidden">
          <TabButton active={activeTab === "performance"} onClick={() => setActiveTab("performance")} icon={<BarChart3 className="w-4 h-4" />} label="Hospital Performance" />
          <TabButton active={activeTab === "disease"} onClick={() => setActiveTab("disease")} icon={<Stethoscope className="w-4 h-4" />} label="Disease Analysis" />
          <TabButton active={activeTab === "predictor"} onClick={() => setActiveTab("predictor")} icon={<Calculator className="w-4 h-4" />} label="AI Billing Predictor" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {uploadStatus && (
          <div className="mb-4 px-4 py-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-medium text-indigo-800 print:hidden">
            {uploadStatus}
          </div>
        )}

        {activeTab === "performance" && <PerformanceTab filters={filters} refreshKey={refreshKey} />}
        {activeTab === "disease" && <DiseaseTab filters={filters} refreshKey={refreshKey} />}
        {activeTab === "predictor" && <PredictorTab filters={filters} />}
      </main>

      <AiChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 py-3 border-b-2 transition ${
        active ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
      }`}
    >
      {icon} {label}
    </button>
  );
}
