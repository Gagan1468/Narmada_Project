import { NextResponse } from "next/server";
import { DRAIN_HOTSPOTS, simulateRiverHealth } from "@/lib/narmada-data";
import { searchNarmadaMemories } from "@/lib/mem0";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

interface AssistantRequest {
  message: string;
  lang?: "en" | "hi";
  interceptedDrainIds?: string[];
  stpEfficiency?: number;
  reportCount?: number;
}

function buildDataBackedReply(
  req: AssistantRequest,
  memories: string[]
): string {
  const q = req.message.toLowerCase();
  const isHi = req.lang === "hi";
  const intercepted = req.interceptedDrainIds ?? [];
  const sim = simulateRiverHealth(intercepted, req.stpEfficiency ?? 90);

  const worstGhat = [...sim.ghats].sort((a, b) => a.healthScore - b.healthScore)[0];
  const cleanestGhat = [...sim.ghats].sort((a, b) => b.healthScore - a.healthScore)[0];
  const uninterceptedCritical = DRAIN_HOTSPOTS.filter(
    (d) => !intercepted.includes(d.id) && d.severity === "Critical"
  );

  const memSnippet =
    memories.length > 0
      ? `\n\n🧠 **Learned from recent reports:**\n• ${memories.slice(0, 2).join("\n• ")}`
      : "";

  if (
    q.includes("gwarighat") ||
    q.includes("ग्वारीघाट") ||
    q.includes("safe") ||
    q.includes("स्नान") ||
    q.includes("bath")
  ) {
    const gwari = sim.ghats.find((g) => g.id === "gwarighat")!;
    if (isHi) {
      return `ग्वारीघाट का वर्तमान स्वास्थ्य स्कोर **${gwari.healthScore}/100** (${gwari.status}) है।\n• BOD: **${gwari.bod} mg/L** (CPCB स्नान मानक: ≤ 3.0 mg/L)\n• घुलित ऑक्सीजन (DO): **${gwari.do} mg/L**\n• फेकल कोलीफॉर्म: **${gwari.fecalColiform} MPN/100ml**\n\nसुझाव: ग्वारीघाट नाला (14.5 MLD) और पोलीपाथर सीवर ओवरफ्लो को सिम्युलेटर में इंटरसेप्ट करने पर यह घाट सुरक्षित हो सकता है।${memSnippet}`;
    }
    return `**Gwarighat Main** currently has a River Health Score of **${gwari.healthScore}/100** (${gwari.status}).\n• **BOD:** ${gwari.bod} mg/L (CPCB bathing limit: ≤ 3.0 mg/L)\n• **Dissolved Oxygen:** ${gwari.do} mg/L (Safe: ≥ 5.0 mg/L)\n• **Fecal Coliform:** ${gwari.fecalColiform} MPN/100ml\n\n**Action:** Intercepting *Gwarighat Nallah (14.5 MLD)* and *Polipathar Sewer Overflow* brings Gwarighat toward full CPCB bathing compliance.${memSnippet}`;
  }

  if (
    q.includes("drain") ||
    q.includes("priority") ||
    q.includes("ngt") ||
    q.includes("नाला")
  ) {
    if (uninterceptedCritical.length === 0) {
      return isHi
        ? `शानदार! सभी गंभीर एनजीटी नाले इंटरसेप्ट किए जा चुके हैं। **${sim.mldDiverted} MLD** सीवेज रोका गया है और नदी स्कोर **${sim.overallScore}/100** है।${memSnippet}`
        : `All critical NGT-flagged drains are intercepted in your simulation! **${sim.mldDiverted} MLD** of untreated sewage is diverted, raising the Narmada Health Index to **${sim.overallScore}/100**.${memSnippet}`;
    }
    const top = uninterceptedCritical.sort((a, b) => b.flowMld - a.flowMld)[0];
    return isHi
      ? `अभी **${uninterceptedCritical.length} गंभीर नाले** अनुपचारित हैं। सर्वोच्च प्राथमिकता **${top.nameHi}** (${top.flowMld} MLD, लागत ₹${top.estimatedCostCr} करोड़) को दी जानी चाहिए।${memSnippet}`
      : `There are **${uninterceptedCritical.length} critical NGT-flagged drains** still discharging untreated flow. Highest ROI target: **${top.name}** (**${top.flowMld} MLD**, est. ₹${top.estimatedCostCr} Cr) — ${top.issueType}.${memSnippet}`;
  }

  return isHi
    ? `**नर्मदा मित्र लाइव सारांश:**\n• कुल स्वास्थ्य सूचकांक: **${sim.overallScore}/100**\n• सबसे स्वच्छ: **${cleanestGhat.nameHi}** (${cleanestGhat.healthScore}/100)\n• सर्वाधिक प्रभावित: **${worstGhat.nameHi}** (${worstGhat.healthScore}/100)\n• रोका गया सीवेज: **${sim.mldDiverted} / ${sim.totalMld} MLD**${memSnippet}`
    : `**Narmada Mitra Live Briefing (Jabalpur):**\n• **Overall River Health Index:** ${sim.overallScore}/100 (${sim.compliantGhats}/6 ghats CPCB compliant)\n• **Cleanest Zone:** ${cleanestGhat.name} (${cleanestGhat.healthScore}/100)\n• **Highest Stress Zone:** ${worstGhat.name} (${worstGhat.healthScore}/100, BOD ${worstGhat.bod} mg/L)\n• **Sewage Diverted:** ${sim.mldDiverted} / ${sim.totalMld} MLD${memSnippet}`;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`assistant:${ip}`, 25, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  try {
    const body = (await req.json()) as AssistantRequest;
    body.message = sanitizeText(body.message, 400);
    const isHi = body.lang === "hi";
    const intercepted = body.interceptedDrainIds ?? [];
    const sim = simulateRiverHealth(intercepted, body.stpEfficiency ?? 90);

    // 1. Retrieve learned memories from Mem0 (or local memory store)
    const { memories, source: memorySource } = await searchNarmadaMemories(
      body.message
    );

    // 2. Call Google Gemini API if GEMINI_API_KEY is configured
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const systemContext = `You are Narmada Mitra, the official AI river conservation intelligence assistant for Jabalpur (Narmada River & NGT drain monitoring).
Respond in ${isHi ? "Hindi (Devanagari)" : "English"} concisely with actionable insights.
Live Telemetry:
- Overall River Health Index: ${sim.overallScore}/100
- CPCB Bathing Compliant Ghats: ${sim.compliantGhats}/6
- Untreated Sewage Diverted: ${sim.mldDiverted}/${sim.totalMld} MLD
- Ghat metrics: ${sim.ghats.map((g) => `${g.name} (Health ${g.healthScore}/100, DO ${g.do}, BOD ${g.bod}, Fecal ${g.fecalColiform})`).join("; ")}
- Learned Citizen & Satellite Memories (Mem0): ${memories.length > 0 ? memories.join(" | ") : "No recent memories"}`;

        const gemRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemContext}\n\nUser question: ${body.message}` }],
                },
              ],
            }),
          }
        );

        if (gemRes.ok) {
          const gemJson = await gemRes.json();
          const reply =
            gemJson?.candidates?.[0]?.content?.parts?.[0]?.text || null;
          if (reply) {
            return NextResponse.json({
              reply,
              provider: "gemini",
              memorySource,
              memoriesUsed: memories.length,
            });
          }
        }
      } catch {
        // fallback below
      }
    }

    const reply = buildDataBackedReply(body, memories);
    return NextResponse.json({
      reply,
      provider: "local",
      memorySource,
      memoriesUsed: memories.length,
    });
  } catch {
    return NextResponse.json({ error: "Assistant failed" }, { status: 400 });
  }
}
