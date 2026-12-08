"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import type { SimulatedGhat } from "@/lib/narmada-data";
import type { Lang } from "@/lib/i18n";

interface WaterQualityChartsProps {
  ghats: SimulatedGhat[];
  selectedGhat: SimulatedGhat;
  lang: Lang;
}

export default function WaterQualityCharts({
  ghats,
  selectedGhat,
  lang,
}: WaterQualityChartsProps) {
  const stretchData = ghats.map((g) => ({
    name: (lang === "hi" ? g.nameHi : g.name).split(" ")[0],
    BOD: g.bod,
    DO: g.do,
    Health: g.healthScore,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-6 shadow-[0_4px_20px_rgba(27,19,60,0.06)]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-['Instrument_Serif'] text-2xl text-[#1B133C]">
              {lang === "hi"
                ? "अपस्ट्रीम → डाउनस्ट्रीम BOD एवं ऑक्सीजन (DO)"
                : "Upstream → Downstream BOD & Dissolved Oxygen"}
            </h3>
            <p className="text-xs text-[#1B133C]/60">
              {lang === "hi"
                ? "CPCB सुरक्षित स्नान मानक: BOD ≤ 3.0 mg/L · DO ≥ 5.0 mg/L"
                : "CPCB Bathing Standard: BOD ≤ 3.0 mg/L · DO ≥ 5.0 mg/L"}
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F6FB] text-[#1B133C] border border-[#1B133C]/10">
            Live Sim
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stretchData} margin={{ top: 10, right: 12, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
              <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <ReferenceLine
                y={3}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{ value: "CPCB BOD Limit (3.0)", position: "top", fill: "#ef4444", fontSize: 10 }}
              />
              <Bar dataKey="BOD" fill="#f97316" radius={[6, 6, 0, 0]} name="BOD (mg/L)" />
              <Bar dataKey="DO" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="DO (mg/L)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-6 shadow-[0_4px_20px_rgba(27,19,60,0.06)]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-['Instrument_Serif'] text-2xl text-[#1B133C]">
              {lang === "hi"
                ? `7-दिवसीय स्वास्थ्य ट्रेंड: ${selectedGhat.nameHi}`
                : `7-Day Health Trend: ${selectedGhat.name}`}
            </h3>
            <p className="text-xs text-[#1B133C]/60">
              {lang === "hi"
                ? "चयनित घाट का साप्ताहिक जल गुणवत्ता सूचकांक"
                : "Weekly River Health Index & BOD trend for selected ghat"}
            </p>
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              selectedGhat.status === "Safe"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : selectedGhat.status === "Moderate"
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {selectedGhat.healthScore}/100
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={selectedGhat.dailyTrend}
              margin={{ top: 10, right: 12, left: -15, bottom: 0 }}
            >
              <defs>
                <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#475569" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#475569" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="health"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#healthGrad)"
                name="Health Score"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
