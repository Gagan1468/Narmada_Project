"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Droplets,
  MapPin,
  BarChart3,
  SlidersHorizontal,
  Megaphone,
  Bot,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Activity,
} from "lucide-react";
import {
  simulateRiverHealth,
  type CitizenReport,
} from "@/lib/narmada-data";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import RiverMap from "@/components/RiverMap";
import WaterQualityCharts from "@/components/WaterQualityCharts";
import DrainSimulator from "@/components/DrainSimulator";
import CitizenReporter from "@/components/CitizenReporter";
import NarmadaMitraChat from "@/components/NarmadaMitraChat";
import NarmadaHero, { type HeroNavTarget } from "@/components/NarmadaHero";
import SignInModal, { type SignedInUser } from "@/components/SignInModal";

type TabId = "map" | "quality" | "simulator" | "report" | "assistant";

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [mode, setMode] = useState<"command" | "citizen">("command");
  const [activeTab, setActiveTab] = useState<TabId>("map");
  const [selectedGhatId, setSelectedGhatId] = useState<string>("gwarighat");
  const [interceptedDrains, setInterceptedDrains] = useState<string[]>([]);
  const [stpEfficiency, setStpEfficiency] = useState<number>(90);
  const [reports, setReports] = useState<CitizenReport[]>([]);
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  const t = UI_TEXT[lang];

  useEffect(() => {
    try {
      const saved = localStorage.getItem("narmada_user");
      if (saved) setUser(JSON.parse(saved));
    } catch {
      // ignore
    }
    fetch("/api/reports")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.reports)) {
          setReports(data.reports);
        }
      })
      .catch(() => {});
  }, []);

  const handleSignedIn = (u: SignedInUser) => {
    setUser(u);
    setMode(u.role === "admin" ? "command" : "citizen");
    try {
      localStorage.setItem("narmada_user", JSON.stringify(u));
    } catch {
      // ignore
    }
  };

  const handleSignOut = () => {
    setUser(null);
    try {
      localStorage.removeItem("narmada_user");
    } catch {
      // ignore
    }
  };

  const handleOpenAuth = (nextAuthMode: "signin" | "signup") => {
    setAuthMode(nextAuthMode);
    setSignInOpen(true);
  };

  const sim = useMemo(
    () => simulateRiverHealth(interceptedDrains, stpEfficiency),
    [interceptedDrains, stpEfficiency]
  );

  const selectedGhat = useMemo(
    () => sim.ghats.find((g) => g.id === selectedGhatId) ?? sim.ghats[1],
    [sim.ghats, selectedGhatId]
  );

  const toggleDrain = (id: string) => {
    setInterceptedDrains((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleHeroNavigate = (tab: HeroNavTarget, nextMode?: "command" | "citizen") => {
    setActiveTab(tab);
    if (nextMode) setMode(nextMode);
    const el = document.getElementById("dashboard");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleUpdateReport = async (
    id: string,
    patch: { status?: CitizenReport["status"]; upvote?: boolean }
  ) => {
    const res = await fetch("/api/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setReports(data.reports);
    }
  };

  const handleDeleteReport = async (id: string) => {
    const res = await fetch(`/api/reports?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setReports(data.reports);
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "map", label: t.tabMap, icon: <MapPin className="w-4 h-4" /> },
    { id: "quality", label: t.tabQuality, icon: <BarChart3 className="w-4 h-4" /> },
    {
      id: "simulator",
      label: t.tabSimulator,
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
    { id: "report", label: t.tabReport, icon: <Megaphone className="w-4 h-4" /> },
    { id: "assistant", label: t.tabAssistant, icon: <Bot className="w-4 h-4" /> },
  ];

  const openReportsCount = reports.filter((r) => r.status !== "Resolved").length;
  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#DFE4F5] via-[#F2F1FA] to-[#E8EAF6] text-[#1B133C] relative">
      <NarmadaHero
        activeTab={activeTab}
        lang={lang}
        mode={mode}
        user={user}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
        onChangeMode={setMode}
        onNavigate={handleHeroNavigate}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
      />

      {/* Unified Command & Citizen Workspace (Hero-matched Glassmorphic Canvas) */}
      <div className="relative overflow-hidden flex-1">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-orange-200/35 blur-3xl" />
        <div className="pointer-events-none absolute top-40 right-1/6 w-[28rem] h-[28rem] rounded-full bg-sky-200/40 blur-3xl" />

      <main
        id="dashboard"
        className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-24 pb-16 space-y-6"
      >
        {/* Workspace Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              {mode === "command"
                ? lang === "hi"
                  ? "एनजीटी कमांड सेंटर"
                  : "NGT Command Center"
                : lang === "hi"
                  ? "नागरिक एक्शन पोर्टल"
                  : "Citizen Action Portal"}
            </span>
            <h2 className="font-['Instrument_Serif'] text-3xl sm:text-4xl text-[#1B133C] tracking-tight mt-1">
              {lang === "hi"
                ? "जबलपुर नर्मदा लाइव इंटेलिजेंस"
                : "Jabalpur Narmada Live Intelligence"}
            </h2>
          </div>
        </div>

        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-4 shadow-[0_4px_20px_rgba(27,19,60,0.05)]">
            <div className="flex items-center justify-between text-xs text-[#1B133C]/65 font-medium">
              <span>{t.riverHealthIndex}</span>
              <Activity className="w-4 h-4 text-orange-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-[#1B133C]">
                {sim.overallScore}
              </span>
              <span className="text-xs text-[#1B133C]/45">/ 100</span>
              <span
                className={`ml-auto text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  sim.overallScore >= 70
                    ? "bg-emerald-50 text-emerald-700"
                    : sim.overallScore >= 55
                      ? "bg-orange-50 text-orange-700"
                      : "bg-red-50 text-red-700"
                }`}
              >
                {sim.overallScore >= 70
                  ? t.safe
                  : sim.overallScore >= 55
                    ? t.moderate
                    : t.critical}
              </span>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-4 shadow-[0_4px_20px_rgba(27,19,60,0.05)]">
            <div className="flex items-center justify-between text-xs text-[#1B133C]/65 font-medium">
              <span>{t.untreatedDiverted}</span>
              <Droplets className="w-4 h-4 text-[#1B133C]" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold text-[#1B133C]">
                {sim.mldDiverted}
              </span>
              <span className="text-xs text-[#1B133C]/55">/ {sim.totalMld} MLD</span>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-4 shadow-[0_4px_20px_rgba(27,19,60,0.05)]">
            <div className="flex items-center justify-between text-xs text-[#1B133C]/65 font-medium">
              <span>{t.cpcbCompliant}</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold text-[#1B133C]">
                {sim.compliantGhats}
              </span>
              <span className="text-xs text-[#1B133C]/55">/ 6 Ghats</span>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-4 shadow-[0_4px_20px_rgba(27,19,60,0.05)]">
            <div className="flex items-center justify-between text-xs text-[#1B133C]/65 font-medium">
              <span>{t.activeReports}</span>
              <AlertCircle className="w-4 h-4 text-orange-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-[#1B133C]">
                {openReportsCount}
              </span>
              <span className="text-xs text-[#1B133C]/55">
                Open ({reports.length} Total)
              </span>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <nav className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-[#1B133C] text-white shadow-[0_4px_14px_rgba(27,19,60,0.2)]"
                    : "bg-white/80 text-[#1B133C]/75 border border-[#1B133C]/10 hover:bg-white hover:text-[#1B133C]"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Tab Content */}
        {activeTab === "map" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap gap-2">
                {sim.ghats.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGhatId(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      g.id === selectedGhatId
                        ? "bg-[#1B133C] text-white border-[#1B133C] shadow-xs"
                        : "bg-white/80 text-[#1B133C]/80 border-[#1B133C]/10 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        g.status === "Safe"
                          ? "bg-emerald-400"
                          : g.status === "Moderate"
                            ? "bg-orange-400"
                            : "bg-red-400"
                      }`}
                    />
                    {lang === "hi" ? g.nameHi : g.name}
                  </button>
                ))}
              </div>

              <RiverMap
                ghats={sim.ghats}
                interceptedDrains={interceptedDrains}
                reports={reports}
                selectedGhatId={selectedGhatId}
                onSelectGhat={setSelectedGhatId}
                lang={lang}
              />
            </div>

            {/* Selected Ghat Inspector */}
            <div className="lg:col-span-4 bg-white/85 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 p-5 shadow-[0_4px_20px_rgba(27,19,60,0.06)] flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1B133C] bg-[#F7F6FB] border border-[#1B133C]/10 px-2.5 py-1 rounded-full">
                    Km {selectedGhat.kmFromBargi} from Bargi
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      selectedGhat.status === "Safe"
                        ? "bg-emerald-100 text-emerald-800"
                        : selectedGhat.status === "Moderate"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedGhat.healthScore}/100 · {selectedGhat.status}
                  </span>
                </div>

                <h2 className="font-['Instrument_Serif'] text-2xl text-[#1B133C] mt-3">
                  {lang === "hi" ? selectedGhat.nameHi : selectedGhat.name}
                </h2>
                <p className="text-xs text-[#1B133C]/65 mt-1 leading-relaxed">
                  {lang === "hi" ? selectedGhat.descriptionHi : selectedGhat.description}
                </p>

                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  <div className="bg-[#F7F6FB] rounded-xl p-3 border border-[#1B133C]/10">
                    <div className="text-[11px] text-[#1B133C]/60">Dissolved Oxygen</div>
                    <div className="text-lg font-bold text-[#1B133C]">
                      {selectedGhat.do} <span className="text-xs font-normal">mg/L</span>
                    </div>
                  </div>
                  <div className="bg-[#F7F6FB] rounded-xl p-3 border border-[#1B133C]/10">
                    <div className="text-[11px] text-[#1B133C]/60">BOD Level</div>
                    <div
                      className={`text-lg font-bold ${
                        selectedGhat.bod <= 3 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {selectedGhat.bod} <span className="text-xs font-normal">mg/L</span>
                    </div>
                  </div>
                  <div className="bg-[#F7F6FB] rounded-xl p-3 border border-[#1B133C]/10">
                    <div className="text-[11px] text-[#1B133C]/60">Fecal Coliform</div>
                    <div className="text-lg font-bold text-[#1B133C]">
                      {selectedGhat.fecalColiform}
                    </div>
                  </div>
                  <div className="bg-[#F7F6FB] rounded-xl p-3 border border-[#1B133C]/10">
                    <div className="text-[11px] text-[#1B133C]/60">Turbidity / pH</div>
                    <div className="text-lg font-bold text-[#1B133C]">
                      {selectedGhat.turbidity}{" "}
                      <span className="text-xs font-normal">NTU</span> · {selectedGhat.ph}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1B133C]/10 space-y-2.5">
                <div
                  className={`rounded-xl p-3 text-xs font-medium flex items-center gap-2 ${
                    selectedGhat.cpcbBathingCompliant
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-orange-50 text-orange-800 border border-orange-200"
                  }`}
                >
                  {selectedGhat.cpcbBathingCompliant ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Meets CPCB Class-B Bathing Standards
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Exceeds CPCB BOD/Coliform bathing limit — intercept upstream drains
                    </>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("simulator")}
                    className="py-2.5 px-3 rounded-xl bg-[#1B133C] hover:bg-[#1B133C]/90 text-white text-xs font-semibold cursor-pointer"
                  >
                    Simulate Drain Fix
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("report")}
                    className="py-2.5 px-3 rounded-xl border border-[#1B133C]/15 bg-white hover:bg-[#F7F6FB] text-[#1B133C] text-xs font-semibold cursor-pointer"
                  >
                    Report Issue Here
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "quality" && (
          <WaterQualityCharts
            ghats={sim.ghats}
            selectedGhat={selectedGhat}
            lang={lang}
          />
        )}

        {activeTab === "simulator" && (
          <DrainSimulator
            interceptedDrains={interceptedDrains}
            onToggleDrain={toggleDrain}
            onApplyPreset={setInterceptedDrains}
            stpEfficiency={stpEfficiency}
            onChangeEfficiency={setStpEfficiency}
            overallScore={sim.overallScore}
            mldDiverted={sim.mldDiverted}
            totalMld={sim.totalMld}
            compliantGhats={sim.compliantGhats}
            ghats={sim.ghats}
            lang={lang}
          />
        )}

        {activeTab === "report" && (
          <div className="space-y-5">
            <RiverMap
              ghats={sim.ghats}
              interceptedDrains={interceptedDrains}
              reports={reports}
              selectedGhatId={selectedGhatId}
              onSelectGhat={setSelectedGhatId}
              lang={lang}
              pickMode={true}
              pickedCoords={pickedCoords}
              onPickCoords={setPickedCoords}
            />
            <CitizenReporter
              reports={reports}
              isAdmin={isAdmin}
              lang={lang}
              pickedCoords={pickedCoords}
              onReportCreated={setReports}
              onUpdateReport={handleUpdateReport}
              onDeleteReport={handleDeleteReport}
            />
          </div>
        )}

        {activeTab === "assistant" && (
          <NarmadaMitraChat
            lang={lang}
            interceptedDrains={interceptedDrains}
            stpEfficiency={stpEfficiency}
            reportCount={reports.length}
          />
        )}
      </main>
      </div>

      <SignInModal
        open={signInOpen}
        initialMode={authMode}
        onClose={() => setSignInOpen(false)}
        onSignedIn={handleSignedIn}
      />
    </div>
  );
}
