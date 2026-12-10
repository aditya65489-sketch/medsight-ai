"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Search } from "lucide-react";
import { fetchDiseases } from "@/lib/api";

interface Props {
  filters: { diseases: string[]; departments: string[] };
  refreshKey: number;
}

export default function DiseaseTab({ filters, refreshKey }: Props) {
  const [search, setSearch] = useState("");
  const [disease, setDisease] = useState("All");
  const [department, setDepartment] = useState("All");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDiseases({ search, disease, department, page, limit: 12 }).then(setData);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, disease, department, page, refreshKey]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm print:hidden">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search patient name..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={disease}
          onChange={(e) => { setDisease(e.target.value); setPage(1); }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Diseases</option>
          {filters.diseases.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={department}
          onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Departments</option>
          {filters.departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {data && (
        <>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-700">Total Patients by Disease</h3>
              <span className="text-xs font-medium text-slate-500">
                Showing {data.kpis.total_records} matching records across {data.kpis.total_diseases} diseases
              </span>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.disease_counts}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="Disease Name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Patient Name</th>
                    <th className="px-4 py-3">Gender / Age</th>
                    <th className="px-4 py-3">District</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Disease</th>
                    <th className="px-4 py-3 text-right">Billing (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.records.map((r: any) => (
                    <tr key={r["Patient ID"]} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{r["Patient ID"]}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{r["Patient Name"]}</td>
                      <td className="px-4 py-2.5 text-slate-600">{r["Gender"]}, {r["Age"]}</td>
                      <td className="px-4 py-2.5 text-slate-600">{r["District"]}</td>
                      <td className="px-4 py-2.5 text-slate-600">{r["Department"]}</td>
                      <td className="px-4 py-2.5">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                          {r["Disease Name"]}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-800">
                        ₹{Number(r["Billing Amount"]).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-600 print:hidden">
              <span>Page {data.pagination.page} of {data.pagination.total_pages}</span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1 rounded border border-slate-300 bg-white disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={page >= data.pagination.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-slate-300 bg-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
