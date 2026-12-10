const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function fetchFilters() {
  const res = await fetch(`${API_URL}/api/filters`);
  if (!res.ok) throw new Error("Failed to load filters");
  return res.json();
}

export async function fetchPerformance(params: {
  district?: string;
  department?: string;
  gender?: string;
}) {
  const query = new URLSearchParams();
  if (params.district) query.set("district", params.district);
  if (params.department) query.set("department", params.department);
  if (params.gender) query.set("gender", params.gender);

  const res = await fetch(`${API_URL}/api/performance?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to load performance data");
  return res.json();
}

export async function fetchDiseases(params: {
  search?: string;
  disease?: string;
  department?: string;
  page?: number;
  limit?: number;
}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.disease) query.set("disease", params.disease);
  if (params.department) query.set("department", params.department);
  query.set("page", String(params.page || 1));
  query.set("limit", String(params.limit || 15));

  const res = await fetch(`${API_URL}/api/diseases?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to load disease data");
  return res.json();
}

export async function predictBilling(payload: {
  age: number;
  gender: string;
  disease: string;
  department: string;
  district: string;
}) {
  const res = await fetch(`${API_URL}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Prediction failed");
  return res.json();
}

export async function askAiCopilot(question: string) {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error("AI chat request failed");
  return res.json();
}

export async function uploadDataset(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Upload failed");
  }
  return res.json();
}
