"use client";

import { useState } from "react";
import { DRAIN_HOTSPOTS, GHAT_STATIONS, type CitizenReport } from "@/lib/narmada-data";
import type { Lang } from "@/lib/i18n";
import {
  Camera,
  MapPin,
  Send,
  ThumbsUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  Trash2,
  Download,
  ShieldCheck,
  Sparkles,
  FileText,
} from "lucide-react";

interface CitizenReporterProps {
  reports: CitizenReport[];
  isAdmin: boolean;
  lang: Lang;
  pickedCoords: { lat: number; lng: number } | null;
  onReportCreated: (reports: CitizenReport[]) => void;
  onUpdateReport: (id: string, patch: { status?: CitizenReport["status"]; upvote?: boolean }) => void;
  onDeleteReport: (id: string) => void;
}

export default function CitizenReporter({
  reports,
  isAdmin,
  lang,
  pickedCoords,
  onReportCreated,
  onUpdateReport,
  onDeleteReport,
}: CitizenReporterProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<CitizenReport["category"]>("Untreated Drain");
  const [ghatId, setGhatId] = useState("gwarighat");
  const [severity, setSeverity] = useState<CitizenReport["severity"]>("High");
  const [reporterName, setReporterName] = useState("");
  const [description, setDescription] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiTagged, setAiTagged] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    "All" | CitizenReport["status"]
  >("All");

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === "string") {
        const dataUrl = reader.result;
        setImageDataUrl(dataUrl);
        setAiAnalyzing(true);
        setAiTagged(null);
        try {
          const res = await fetch("/api/classify-photo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageDataUrl: dataUrl }),
          });
          if (res.ok) {
            const ai = await res.json();
            if (ai.title) setTitle(ai.title);
            if (ai.category) setCategory(ai.category);
            if (ai.severity) setSeverity(ai.severity);
            if (ai.description) setDescription(ai.description);
            setAiTagged(
              ai.provider === "gemini-vision"
                ? "Auto-classified by Gemini Vision"
                : "Auto-classified by AI Triage"
            );
          }
        } finally {
          setAiAnalyzing(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);

    const ghat = GHAT_STATIONS.find((g) => g.id === ghatId) ?? GHAT_STATIONS[1];
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          ghatId: ghat.id,
          ghatName: ghat.name,
          lat: pickedCoords?.lat ?? ghat.lat,
          lng: pickedCoords?.lng ?? ghat.lng,
          severity,
          reporterName: reporterName.trim() || "Jabalpur Citizen",
          description,
          imageDataUrl,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onReportCreated(data.reports);
        setTitle("");
        setDescription("");
        setImageDataUrl(undefined);
        setSubmittedMsg(true);
        setTimeout(() => setSubmittedMsg(false), 3500);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const exportCsv = () => {
    const header = "ID,Title,Category,Ghat,Severity,Status,Reporter,Upvotes,Lat,Lng\n";
    const rows = reports
      .map(
        (r) =>
          `"${r.id}","${r.title.replace(/"/g, '""')}","${r.category}","${r.ghatName}","${r.severity}","${r.status}","${r.reporterName}",${r.upvotes},${r.lat},${r.lng}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "narmada-reports-jabalpur.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const openNgtBriefing = () => {
    const win = window.open("", "_blank", "width=850,height=700");
    if (!win) return;
    const totalMld = DRAIN_HOTSPOTS.reduce((a, d) => a + d.flowMld, 0).toFixed(1);
    const totalCapex = DRAIN_HOTSPOTS.reduce((a, d) => a + d.estimatedCostCr, 0).toFixed(1);
    const drainRows = DRAIN_HOTSPOTS.map(
      (d) =>
        `<tr><td>${d.name}</td><td>${d.ward}</td><td>${d.flowMld} MLD</td><td>₹${d.estimatedCostCr} Cr</td><td>${d.severity}</td></tr>`
    ).join("");
    const reportRows = reports
      .map(
        (r) =>
          `<tr><td>${r.title}</td><td>${r.ghatName}</td><td>${r.severity}</td><td><b>${r.status}</b></td></tr>`
      )
      .join("");

    win.document.write(`<!doctype html><html><head><title>NGT Compliance Briefing - Jabalpur</title>
      <style>body{font-family:Arial,sans-serif;padding:32px;color:#1B133C;line-height:1.5}
      h1{margin:0 0 4px} .sub{color:#555;font-size:13px;margin-bottom:20px}
      .kpis{display:flex;gap:16px;margin-bottom:24px} .kpi{flex:1;border:1px solid #ddd;border-radius:10px;padding:12px}
      table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px}
      th,td{border:1px solid #ddd;padding:8px;text-align:left} th{background:#f4f4f8}</style></head>
      <body>
        <h1>NarmadaWatch — NGT Compliance Briefing (Jabalpur)</h1>
        <div class="sub">Generated: ${new Date().toLocaleString()} · Stretch: Bargi Dam to Bhedaghat</div>
        <div class="kpis">
          <div class="kpi"><small>Total Untreated Drain Load</small><h2>${totalMld} MLD</h2></div>
          <div class="kpi"><small>Est. Interception Capex</small><h2>₹${totalCapex} Cr</h2></div>
          <div class="kpi"><small>Unresolved / Active Reports</small><h2>${counts.Unresolved + counts["To Be Resolved"]} / ${counts.All}</h2></div>
        </div>
        <h3>Priority NGT-Flagged Drains</h3>
        <table><thead><tr><th>Drain</th><th>Ward</th><th>Flow</th><th>Est. Capex</th><th>Severity</th></tr></thead><tbody>${drainRows}</tbody></table>
        <h3 style="margin-top:24px">Citizen & Admin Report Log</h3>
        <table><thead><tr><th>Issue</th><th>Ghat</th><th>Severity</th><th>Status</th></tr></thead><tbody>${reportRows}</tbody></table>
        <script>window.print()</script>
      </body></html>`);
    win.document.close();
  };

  const filteredReports =
    statusFilter === "All"
      ? reports
      : reports.filter((r) => r.status === statusFilter);

  const counts = {
    All: reports.length,
    Unresolved: reports.filter((r) => r.status === "Unresolved").length,
    "To Be Resolved": reports.filter((r) => r.status === "To Be Resolved").length,
    Resolved: reports.filter((r) => r.status === "Resolved").length,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4"
      >
        <div>
          <h3 className="font-['Instrument_Serif'] text-2xl text-[#1B133C]">
            {lang === "hi" ? "नया प्रदूषण अलर्ट दर्ज करें" : "Submit Live Pollution Alert"}
          </h3>
          <p className="text-xs text-[#1B133C]/65 mt-0.5">
            {lang === "hi"
              ? "आपकी रिपोर्ट तुरंत जबलपुर नर्मदा मैप और नगर निगम डैशबोर्ड पर दिखती है।"
              : "Appears instantly on the live Jabalpur river map, Supabase & Mem0 AI memory."}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B133C] mb-1">
            {lang === "hi" ? "समस्या का शीर्षक *" : "Issue Title *"}
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              lang === "hi"
                ? "उदा. ग्वारीघाट के पास गंदा नाला गिर रहा है"
                : "e.g., Untreated drain flowing near Gwarighat steps"
            }
            className="w-full rounded-xl border border-[#1B133C]/15 bg-white/80 px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#1B133C] mb-1">
              {lang === "hi" ? "श्रेणी" : "Category"}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CitizenReport["category"])}
              className="w-full rounded-xl border border-[#1B133C]/15 bg-white/80 px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
            >
              <option value="Untreated Drain">Untreated Drain</option>
              <option value="Solid Waste / Plastic">Solid Waste / Plastic</option>
              <option value="Ritual / Idol Waste">Ritual / Idol Waste</option>
              <option value="Industrial / Foam">Industrial / Foam</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B133C] mb-1">
              {lang === "hi" ? "गंभीरता" : "Severity"}
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as CitizenReport["severity"])}
              className="w-full rounded-xl border border-[#1B133C]/15 bg-white/80 px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
            >
              <option value="High">High (Urgent)</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#1B133C] mb-1">
              {lang === "hi" ? "निकटतम घाट" : "Nearest Ghat"}
            </label>
            <select
              value={ghatId}
              onChange={(e) => setGhatId(e.target.value)}
              className="w-full rounded-xl border border-[#1B133C]/15 bg-white/80 px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
            >
              {GHAT_STATIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {lang === "hi" ? g.nameHi : g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B133C] mb-1">
              {lang === "hi" ? "आपका नाम" : "Your Name"}
            </label>
            <input
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="e.g., Ananya Sharma"
              className="w-full rounded-xl border border-[#1B133C]/15 bg-white/80 px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
            />
          </div>
        </div>

        {pickedCoords && (
          <div className="text-xs bg-orange-50 text-orange-900 px-3 py-2 rounded-xl flex items-center gap-2 border border-orange-200">
            <MapPin className="w-4 h-4 shrink-0 text-orange-500" />
            Custom GPS Pin: {pickedCoords.lat}, {pickedCoords.lng}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#1B133C] mb-1">
            {lang === "hi" ? "विवरण" : "Details"}
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              lang === "hi"
                ? "नाले के रंग, गंध या स्थान का संक्षिप्त विवरण लिखें..."
                : "Describe water color, odor, or exact landmark..."
            }
            className="w-full rounded-xl border border-[#1B133C]/15 bg-white/80 px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#1B133C] px-3 py-2.5 rounded-xl border border-dashed border-[#1B133C]/25 hover:bg-white cursor-pointer">
            <Camera className="w-4 h-4 text-orange-500" />
            {imageDataUrl
              ? lang === "hi"
                ? "फोटो जुड़ी ✓"
                : "Photo Attached ✓"
              : lang === "hi"
                ? "फोटो जोड़ें"
                : "Attach Photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-[#1B133C] hover:bg-[#1B133C]/90 text-white text-sm font-semibold flex items-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-4 h-4 text-orange-400" />
            {submitting
              ? "Sending..."
              : lang === "hi"
                ? "रिपोर्ट भेजें"
                : "Submit Report"}
          </button>
        </div>

        {(aiAnalyzing || aiTagged) && (
          <div className="text-xs font-semibold text-[#1B133C] bg-orange-50 border border-orange-200 px-3 py-2 rounded-xl flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
            {aiAnalyzing ? "AI analyzing uploaded photo..." : aiTagged}
          </div>
        )}

        {submittedMsg && (
          <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
            ✓ Report published & synced to AI memory!
          </div>
        )}
      </form>

      {/* Right: Live Citizen & Admin Triage Feed */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-['Instrument_Serif'] text-2xl text-[#1B133C] flex items-center gap-2">
              {isAdmin
                ? lang === "hi"
                  ? "एडमिन रिपोर्ट प्रबंधन"
                  : "Admin Report Control Center"
                : lang === "hi"
                  ? "सक्रिय नागरिक रिपोर्ट्स"
                  : "Live Citizen Reports"}
              {isAdmin && (
                <span className="text-[11px] font-sans font-semibold px-2.5 py-0.5 rounded-full bg-[#1B133C] text-white inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-orange-400" /> Admin
                </span>
              )}
            </h3>
            <p className="text-xs text-[#1B133C]/60">
              {filteredReports.length} {lang === "hi" ? "रिपोर्ट दिख रही हैं" : "reports shown"}
            </p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openNgtBriefing}
                className="px-3 py-1.5 rounded-xl bg-[#1B133C] hover:bg-[#1B133C]/90 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-orange-400" />
                NGT Briefing
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#1B133C]/15 hover:bg-[#1B133C] hover:text-white text-xs font-semibold text-[#1B133C] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(["All", "Unresolved", "To Be Resolved", "Resolved"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#1B133C] text-white"
                    : "bg-white/80 text-[#1B133C]/75 border border-[#1B133C]/10 hover:bg-white"
                }`}
              >
                {st} ({counts[st]})
              </button>
            )
          )}
        </div>

        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {filteredReports.map((r) => (
            <div
              key={r.id}
              className="glass-card rounded-2xl p-4 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        r.severity === "High"
                          ? "bg-red-100 text-red-700"
                          : r.severity === "Medium"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {r.severity}
                    </span>
                    <span className="text-xs font-medium text-[#1B133C] bg-[#F7F6FB] px-2.5 py-0.5 rounded-full border border-[#1B133C]/10">
                      {r.category}
                    </span>
                    <span className="text-xs text-[#1B133C]/60">{r.ghatName}</span>
                  </div>
                  <h4 className="font-semibold text-[#1B133C] text-sm">{r.title}</h4>
                  {r.description && (
                    <p className="text-xs text-[#1B133C]/70 leading-relaxed">{r.description}</p>
                  )}
                </div>

                {r.imageDataUrl && (
                  <img
                    src={r.imageDataUrl}
                    alt="Report attachment"
                    className="w-16 h-16 rounded-xl object-cover border border-[#1B133C]/15 shrink-0"
                  />
                )}
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#1B133C]/10 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3 text-xs text-[#1B133C]/60">
                  <span>By {r.reporterName}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateReport(r.id, { upvote: true })}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F6FB] border border-[#1B133C]/10 hover:bg-[#1B133C] hover:text-white text-[#1B133C] font-medium transition-colors cursor-pointer"
                  >
                    <ThumbsUp className="w-3 h-3" /> {r.upvotes}
                  </button>
                </div>

                {isAdmin ? (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(["Unresolved", "To Be Resolved", "Resolved"] as const).map(
                      (statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() =>
                            onUpdateReport(r.id, { status: statusOption })
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                            r.status === statusOption
                              ? statusOption === "Resolved"
                                ? "bg-emerald-600 text-white"
                                : statusOption === "To Be Resolved"
                                  ? "bg-orange-500 text-white"
                                  : "bg-red-600 text-white"
                              : "bg-[#F7F6FB] text-[#1B133C]/75 hover:bg-slate-200"
                          }`}
                        >
                          {statusOption}
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteReport(r.id)}
                      title="Delete report"
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                      r.status === "Resolved"
                        ? "bg-emerald-100 text-emerald-800"
                        : r.status === "To Be Resolved"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {r.status === "Resolved" ? (
                      <CheckCircle className="w-3.5 h-3.5" />
                    ) : r.status === "Unresolved" ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {r.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
