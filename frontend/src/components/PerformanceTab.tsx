"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid,
} from "recharts";
import { IndianRupee, Receipt, Users, Calendar, Sparkles } from "lucide-react";
import { fetchPerformance } from "@/lib/api";

const COLORS = ["#6366f1", "#a855f7", "#ec4899", "#14b8a6", "#f59e0b"];

interface Props {
  filters: { districts: string[]; departments: string[]; genders: string[] };
  refreshKey: number;
}

export default function PerformanceTab({ filters, refreshKey }: Props) {
  const [district, setDistrict] = useState("All");
  const [department, setDepartment] = useState("All");
  const [gender, setGender] = useState("All");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchPerformance({ district, department, gender })
      .then(setData)
      .finally(() => setLoading(false));
  }, [district, department, gender, refreshKey]);

  const formatINR = (val: number) =>
    val >= 1_000_000
      ? `₹${(val / 1_000_000).toFixed(2)}M`
      : val >= 1_000
      ? `₹${(val / 1_000).toFixed(1)}K`
      : `₹${val}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm print:hidden">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase">District</label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Districts</option>
            {filters.districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase">Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Departments</option>
            {filters.departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase">Gender</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Genders</option>
            {filters.genders.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      {loading || !data?.kpis?.total_patients ? (
        <div className="text-center py-12 text-slate-500">
          {loading ? "Loading analytics..." : "No records match the selected filters."}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={<IndianRupee className="w-5 h-5 text-indigo-600" />} label="Total Revenue" value={formatINR(data.kpis.total_revenue)} />
            <KpiCard icon={<Receipt className="w-5 h-5 text-purple-600" />} label="Average Bill" value={formatINR(data.kpis.average_bill)} />
            <KpiCard icon={<Users className="w-5 h-5 text-teal-600" />} label="Total Patients" value={data.kpis.total_patients.toLocaleString()} />
            <KpiCard icon={<Calendar className="w-5 h-5 text-amber-600" />} label="Average Age" value={`${data.kpis.average_age} yrs`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Department-Wise Patients</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.charts.department_patients} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" fontSize={12} />
                  <YAxis dataKey="Department" type="category" width={90} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="patients" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Department-Wise Revenue</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.charts.department_revenue}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="Department" fontSize={11} />
                  <YAxis fontSize={11} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
                  <Tooltip formatter={(v: any) => formatINR(Number(v))} />
                  <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-indigo-50/70 p-5 rounded-xl border border-indigo-100">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-indigo-900">Automated Overview</h3>
              </div>
              <ul className="space-y-3">
                {data.insights.map((text: string, idx: number) => (
                  <li key={idx} className="bg-white p-3 rounded-lg text-sm text-slate-700 border border-indigo-100 shadow-xs">
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Gender Distribution</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.charts.gender_distribution} dataKey="count" nameKey="Gender" innerRadius={55} outerRadius={85} label>
                    {data.charts.gender_distribution.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Age Group Distribution</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.charts.age_group_distribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="Age Group" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Top Diseases</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.charts.top_diseases} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" fontSize={12} />
                  <YAxis dataKey="Disease Name" type="category" width={95} fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="patients" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function KpiCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className="p-3 rounded-lg bg-slate-100">{icon}</div>
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
