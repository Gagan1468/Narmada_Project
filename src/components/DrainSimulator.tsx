"use client";

import { DRAIN_HOTSPOTS, type SimulatedGhat } from "@/lib/narmada-data";
import type { Lang } from "@/lib/i18n";
import { ShieldAlert, CheckCircle2, RotateCcw, Zap, SlidersHorizontal } from "lucide-react";

interface DrainSimulatorProps {
  interceptedDrains: string[];
  onToggleDrain: (id: string) => void;
  onApplyPreset: (ids: string[]) => void;
  stpEfficiency: number;
  onChangeEfficiency: (val: number) => void;
  overallScore: number;
  mldDiverted: number;
  totalMld: number;
  compliantGhats: number;
  ghats: SimulatedGhat[];
  lang: Lang;
}

export default function DrainSimulator({
  interceptedDrains,
  onToggleDrain,
  onApplyPreset,
  stpEfficiency,
  onChangeEfficiency,
  overallScore,
  mldDiverted,
  totalMld,
  compliantGhats,
  lang,
}: DrainSimulatorProps) {
  const interceptedSet = new Set(interceptedDrains);
  const totalCostCr = DRAIN_HOTSPOTS.filter((d) => interceptedSet.has(d.id))
    .reduce((acc, d) => acc + d.estimatedCostCr, 0)
    .toFixed(1);

  return (
    <div className="space-y-5">
      {/* Top Control & Impact Bar */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-6 shadow-[0_4px_20px_rgba(27,19,60,0.06)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-['Instrument_Serif'] text-2xl sm:text-3xl text-[#1B133C] flex items-center gap-2.5">
              <SlidersHorizontal className="w-5 h-5 text-orange-500" />
              {lang === "hi"
                ? "एनजीटी नाला इंटरसेप्शन एवं एसटीपी डिजिटल ट्विन"
                : "NGT Drain Interception & STP Digital Twin"}
            </h2>
            <p className="text-sm text-[#1B133C]/65 mt-1">
              {lang === "hi"
                ? "अनुपचारित नालों को एसटीपी की ओर मोड़कर ग्वारीघाट, तिलवारा और भेड़ाघाट पर असर देखें।"
                : "Toggle untreated drains to simulate sewer diversion & STP treatment impact on downstream ghats."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onApplyPreset([])}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#1B133C]/15 bg-white hover:bg-[#F7F6FB] text-[#1B133C] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === "hi" ? "वर्तमान स्थिति (0)" : "Baseline (0)"}
            </button>
            <button
              onClick={() =>
                onApplyPreset(["drain-gwarighat", "drain-omti", "drain-khandari"])
              }
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-orange-500" />
              {lang === "hi" ? "शीर्ष 3 एनजीटी नाले" : "Top 3 NGT Drains"}
            </button>
            <button
              onClick={() => onApplyPreset(DRAIN_HOTSPOTS.map((d) => d.id))}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1B133C] text-white hover:bg-[#1B133C]/90 flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {lang === "hi" ? "100% सीवर कनेक्शन" : "100% Interception"}
            </button>
          </div>
        </div>

        {/* Metrics + STP Efficiency Slider */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-5 pt-5 border-t border-[#1B133C]/10">
          <div className="bg-[#F7F6FB] rounded-xl p-3.5 border border-[#1B133C]/10">
            <div className="text-xs text-[#1B133C]/60">
              {lang === "hi" ? "सिम्युलेटेड नदी स्कोर" : "Simulated River Index"}
            </div>
            <div className="text-2xl font-bold text-[#1B133C] mt-1">
              {overallScore}
              <span className="text-sm font-normal text-[#1B133C]/45">/100</span>
            </div>
          </div>
          <div className="bg-[#F7F6FB] rounded-xl p-3.5 border border-[#1B133C]/10">
            <div className="text-xs text-[#1B133C]/60">
              {lang === "hi" ? "रोका गया अनुपचारित सीवेज" : "Untreated Flow Diverted"}
            </div>
            <div className="text-2xl font-bold text-[#1B133C] mt-1">
              {mldDiverted}{" "}
              <span className="text-xs font-medium text-[#1B133C]/55">/ {totalMld} MLD</span>
            </div>
          </div>
          <div className="bg-emerald-50/80 rounded-xl p-3.5 border border-emerald-200/70">
            <div className="text-xs text-emerald-800">
              {lang === "hi" ? "CPCB सुरक्षित स्नान घाट" : "CPCB Bathing Compliant"}
            </div>
            <div className="text-2xl font-bold text-emerald-900 mt-1">
              {compliantGhats} <span className="text-sm font-normal text-emerald-700">/ 6</span>
            </div>
          </div>
          <div className="bg-[#F7F6FB] rounded-xl p-3.5 border border-[#1B133C]/10">
            <div className="text-xs text-[#1B133C]/70 flex justify-between">
              <span>{lang === "hi" ? "STP क्षमता" : "STP Efficiency"}</span>
              <span className="font-bold text-[#1B133C]">{stpEfficiency}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={98}
              value={stpEfficiency}
              onChange={(e) => onChangeEfficiency(Number(e.target.value))}
              className="w-full mt-2 accent-orange-500 cursor-pointer"
            />
            <div className="text-[11px] text-[#1B133C]/65 mt-1">
              Est. Capex: <b className="text-[#1B133C]">₹{totalCostCr} Cr</b>
            </div>
          </div>
        </div>
      </div>

      {/* Drain Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DRAIN_HOTSPOTS.map((drain) => {
          const isIntercepted = interceptedSet.has(drain.id);
          return (
            <div
              key={drain.id}
              onClick={() => onToggleDrain(drain.id)}
              className={`rounded-2xl border p-5 transition-all cursor-pointer select-none shadow-[0_4px_20px_rgba(27,19,60,0.05)] ${
                isIntercepted
                  ? "bg-emerald-50/80 border-emerald-300"
                  : "bg-white/85 backdrop-blur-md border-[#1B133C]/10 hover:border-[#1B133C]/25"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {drain.ngtFlagged && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                        NGT Flagged
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-[#1B133C]/60">
                      {drain.flowMld} MLD
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#1B133C] mt-2 text-sm">
                    {lang === "hi" ? drain.nameHi : drain.name}
                  </h3>
                  <p className="text-xs text-[#1B133C]/55">{drain.ward}</p>
                </div>

                <button
                  type="button"
                  aria-label="Toggle drain interception"
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                    isIntercepted ? "bg-emerald-600" : "bg-[#1B133C]/20"
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow absolute top-1 transition-transform ${
                      isIntercepted ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <p className="text-xs text-[#1B133C]/70 mt-3 leading-relaxed">
                {lang === "hi" ? drain.issueTypeHi : drain.issueType}
              </p>

              <div className="mt-3.5 pt-3 border-t border-[#1B133C]/10 flex items-center justify-between text-xs">
                <span className="text-[#1B133C]/60">
                  Cost: <b className="text-[#1B133C]">₹{drain.estimatedCostCr} Cr</b>
                </span>
                {isIntercepted ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === "hi" ? "STP से जुड़ा" : "Diverted to STP"}
                  </span>
                ) : (
                  <span className="text-red-600 font-semibold flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {lang === "hi" ? "सीधा नाला प्रवाह" : "Untreated Discharge"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
