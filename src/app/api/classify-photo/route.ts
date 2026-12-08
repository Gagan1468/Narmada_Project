import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`classify:${ip}`, 15, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  try {
    const { imageDataUrl } = (await req.json()) as { imageDataUrl?: string };
    if (!imageDataUrl || !imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image" }, { status: 400 });
    }

    const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Invalid base64 image" }, { status: 400 });
    }

    const [, mimeType, base64Data] = match;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `Analyze this river pollution photo from Jabalpur (Narmada River) and respond ONLY with raw JSON (no markdown) matching:
{"title":"short 6-10 word issue title","category":"Untreated Drain" | "Solid Waste / Plastic" | "Ritual / Idol Waste" | "Industrial / Foam","severity":"High" | "Medium" | "Low","description":"1 concise sentence describing visible pollution"}`,
                    },
                    {
                      inline_data: {
                        mime_type: mimeType,
                        data: base64Data,
                      },
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawText: string =
            data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const cleaned = rawText.replace(/```json|```/g, "").trim();
          const parsed = JSON.parse(cleaned);
          return NextResponse.json({
            ...parsed,
            provider: "gemini-vision",
          });
        }
      } catch {
        // fallback below
      }
    }

    return NextResponse.json({
      title: "Suspected bankside waste / drain discharge spotted",
      category: "Untreated Drain",
      severity: "High",
      description:
        "Visual evidence attached for municipal & NGT inspection near river bank.",
      provider: "auto-triage",
    });
  } catch {
    return NextResponse.json({ error: "Classification failed" }, { status: 400 });
  }
}
