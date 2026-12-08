"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { Bot, Send, Sparkles, User } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  meta?: string;
}

interface NarmadaMitraChatProps {
  lang: Lang;
  interceptedDrains: string[];
  stpEfficiency: number;
  reportCount: number;
}

export default function NarmadaMitraChat({
  lang,
  interceptedDrains,
  stpEfficiency,
  reportCount,
}: NarmadaMitraChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        lang === "hi"
          ? "नमस्ते! मैं **नर्मदा मित्र** हूँ — जबलपुर नदी संरक्षण सहायक। मुझसे ग्वारीघाट की जल गुणवत्ता, एनजीटी नाला प्राथमिकता, या नागरिक योगदान के बारे में पूछें।"
          : "Namaste! I'm **Narmada Mitra**, your Jabalpur river conservation assistant. Ask me about Gwarighat water safety, NGT drain priorities, or how citizens can help.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const quickPrompts =
    lang === "hi"
      ? [
          "क्या आज ग्वारीघाट स्नान के लिए सुरक्षित है?",
          "सबसे पहले किस नाले को रोकना चाहिए?",
          "नागरिक कैसे मदद कर सकते हैं?",
        ]
      : [
          "Is Gwarighat safe for bathing right now?",
          "Which NGT drain should be diverted first?",
          "How can citizens help clean Narmada?",
        ];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          lang,
          interceptedDrainIds: interceptedDrains,
          stpEfficiency,
          reportCount,
        }),
      });
      const data = await res.json();
      const metaLabel = `${
        data.provider === "gemini" ? "Gemini 2.5 Flash" : "Telemetry Engine"
      } · ${data.memoriesUsed ?? 0} ${
        data.memorySource === "mem0" ? "Mem0" : "Local"
      } memories`;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Unable to fetch live analysis right now.",
          meta: metaLabel,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-[#1B133C]/10 shadow-[0_4px_20px_rgba(27,19,60,0.06)] overflow-hidden flex flex-col h-[540px]">
      {/* Header */}
      <div className="px-5 py-4 bg-[#1B133C] text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-['Instrument_Serif'] text-xl tracking-wide flex items-center gap-1.5">
              {lang === "hi" ? "नर्मदा मित्र AI सहायक" : "Narmada Mitra AI Assistant"}
              <Sparkles className="w-4 h-4 text-orange-400" />
            </h3>
            <p className="text-xs text-white/70">
              {lang === "hi"
                ? "लाइव डैशबोर्ड और एनजीटी डेटा से जुड़ा"
                : "Grounded in live Jabalpur ghat & NGT drain telemetry"}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2.5 bg-[#F7F6FB] border-b border-[#1B133C]/10 flex gap-2 overflow-x-auto">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="text-xs font-medium px-3 py-1.5 rounded-xl bg-white border border-[#1B133C]/10 hover:border-[#1B133C]/30 text-[#1B133C] whitespace-nowrap cursor-pointer transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F6FB]/40">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-start gap-2.5 ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {m.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-[#1B133C]/10 text-[#1B133C] flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                m.role === "user"
                  ? "bg-[#1B133C] text-white rounded-br-sm"
                  : "bg-white border border-[#1B133C]/10 text-[#1B133C] rounded-bl-sm shadow-xs"
              }`}
            >
              {m.content}
              {m.meta && (
                <div className="mt-2 pt-1.5 border-t border-[#1B133C]/10 text-[10px] font-semibold text-orange-600">
                  ⚡ {m.meta}
                </div>
              )}
            </div>
            {m.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 italic pl-9">
            Narmada Mitra is analyzing live telemetry...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 bg-white border-t border-[#1B133C]/10 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "hi" ? "नर्मदा मित्र से कुछ भी पूछें..." : "Ask Narmada Mitra anything..."
          }
          className="flex-1 rounded-xl border border-[#1B133C]/15 bg-[#F7F6FB] px-3.5 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-xl bg-[#1B133C] hover:bg-[#1B133C]/90 text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4 text-orange-400" />
        </button>
      </form>
    </div>
  );
}
