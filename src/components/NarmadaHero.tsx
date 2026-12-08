"use client";

import { useState } from "react";
import { User, LogOut, ShieldCheck, ChevronDown, Languages } from "lucide-react";
import type { SignedInUser } from "@/components/SignInModal";
import type { Lang } from "@/lib/i18n";

export type HeroNavTarget = "map" | "quality" | "simulator" | "report" | "assistant";

interface NarmadaHeroProps {
  activeTab: HeroNavTarget;
  lang: Lang;
  mode: "command" | "citizen";
  user: SignedInUser | null;
  onToggleLang: () => void;
  onChangeMode: (mode: "command" | "citizen") => void;
  onNavigate: (tab: HeroNavTarget, mode?: "command" | "citizen") => void;
  onOpenAuth: (authMode: "signin" | "signup") => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: HeroNavTarget; labelEn: string; labelHi: string }[] = [
  { id: "map", labelEn: "River Map", labelHi: "नदी मानचित्र" },
  { id: "quality", labelEn: "Water Quality", labelHi: "जल गुणवत्ता" },
  { id: "simulator", labelEn: "Drain Sim", labelHi: "नाला सिम" },
  { id: "report", labelEn: "Report", labelHi: "रिपोर्ट" },
  { id: "assistant", labelEn: "Narmada Mitra", labelHi: "नर्मदा मित्र" },
];

export default function NarmadaHero({
  activeTab,
  lang,
  mode,
  user,
  onToggleLang,
  onChangeMode,
  onNavigate,
  onOpenAuth,
  onSignOut,
}: NarmadaHeroProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <section className="relative h-screen w-full overflow-hidden flex flex-col">
      {/* Background Video */}
      <div className="absolute inset-0 z-0">
        <video
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260714_113715_c7e0daa0-8bdd-4486-a2da-040901f8f0ea.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-[130%] object-cover object-top"
        />
      </div>

      {/* Single Top Fixed Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 pt-4 md:pt-5 px-4 flex justify-center">
        <nav className="bg-white/75 backdrop-blur-md border border-[#1B133C]/10 rounded-2xl px-4 md:px-5 py-2.5 shadow-[0_4px_20px_rgba(27,19,60,0.08)] flex items-center gap-3 md:gap-5 max-w-full">
          {/* Custom SVG Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 cursor-pointer shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 256 256"
              fill="#1B133C"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z" />
              <path d="M 256 128 L 128 128 L 0 0 L 128 0 Z" />
            </svg>
            <span className="text-sm font-semibold text-[#1B133C] tracking-tight">
              {lang === "hi" ? "नर्मदा वॉच" : "NarmadaWatch"}
            </span>
          </button>

          {/* Navigation Links */}
          <div className="hidden lg:flex items-center gap-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-medium transition-opacity cursor-pointer whitespace-nowrap ${
                  activeTab === item.id
                    ? "text-[#1B133C] font-semibold"
                    : "text-[#1B133C]/75 hover:text-[#1B133C]"
                }`}
              >
                {lang === "hi" ? item.labelHi : item.labelEn}
              </button>
            ))}
          </div>

          {/* Right Controls: Mode + Hindi Toggle + Sign In / Profile */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#1B133C]/15">
            {/* Portal Mode Switch */}
            <div className="hidden md:inline-flex rounded-xl bg-[#1B133C]/5 p-0.5 border border-[#1B133C]/10">
              <button
                type="button"
                onClick={() => onChangeMode("citizen")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  mode === "citizen"
                    ? "bg-white text-[#1B133C] shadow-xs"
                    : "text-[#1B133C]/65 hover:text-[#1B133C]"
                }`}
              >
                {lang === "hi" ? "नागरिक" : "Citizen"}
              </button>
              <button
                type="button"
                onClick={() => onChangeMode("command")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  mode === "command"
                    ? "bg-[#1B133C] text-white shadow-xs"
                    : "text-[#1B133C]/65 hover:text-[#1B133C]"
                }`}
              >
                {lang === "hi" ? "एनजीटी कमांड" : "NGT Command"}
              </button>
            </div>

            {/* Hindi / English Toggle */}
            <button
              type="button"
              onClick={onToggleLang}
              className="px-2.5 py-1.5 rounded-xl border border-[#1B133C]/15 bg-white/80 hover:bg-white text-xs font-semibold text-[#1B133C] flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Languages className="w-3.5 h-3.5 text-orange-500" />
              {lang === "en" ? "हिन्दी" : "EN"}
            </button>

            {/* Sign In / Sign Up OR Profile */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 rounded-xl bg-[#1B133C] text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#1B133C]/90 transition-colors cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[11px] font-bold">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">{user.fullName}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-[#1B133C]/10 p-3 text-left z-50">
                    <div className="pb-2 mb-2 border-b border-slate-100">
                      <div className="text-xs font-bold text-[#1B133C] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-orange-500" />
                        {user.fullName}
                      </div>
                      <div className="text-[11px] text-[#1B133C]/60 truncate">
                        {user.email}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F6FB] text-[#1B133C]">
                        <ShieldCheck className="w-3 h-3 text-orange-500" />
                        {user.role === "authority" ? "NGT Officer" : "Citizen"} · {user.ward}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigate("report");
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#1B133C] hover:bg-[#F7F6FB] cursor-pointer"
                    >
                      My Pollution Reports
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigate(
                          "simulator",
                          user.role === "authority" ? "command" : "citizen"
                        );
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#1B133C] hover:bg-[#F7F6FB] cursor-pointer"
                    >
                      Open Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignOut();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1.5 mt-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth("signin")}
                  className="text-xs font-medium text-[#1B133C]/85 hover:text-[#1B133C] px-2.5 py-1.5 rounded-xl hover:bg-white/70 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === "hi" ? "लॉग इन" : "Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth("signup")}
                  className="text-xs font-semibold bg-[#1B133C] text-white px-3 py-1.5 rounded-xl hover:bg-[#1B133C]/90 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === "hi" ? "साइन अप" : "Sign Up"}
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero Content */}
      <div className="relative z-10 mt-24 md:mt-28 flex flex-col items-center text-center px-4">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2.5 rounded-xl border border-[#1B133C]/10 bg-white/70 backdrop-blur-sm px-4 py-2 text-sm font-medium text-[#1B133C]">
          <span className="bg-orange-500 rounded w-5 h-5 flex items-center justify-center text-white font-bold text-xs">
            N
          </span>
          <span>
            {lang === "hi"
              ? "जबलपुर · एनजीटी नदी बुद्धिमत्ता"
              : "Jabalpur · NGT River Intelligence"}
          </span>
        </div>

        {/* Heading */}
        <h1 className="font-['Instrument_Serif'] text-4xl sm:text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight text-[#1B133C] max-w-4xl">
          <span className="block">
            {lang === "hi" ? "नर्मदा संरक्षण" : "Monitor Narmada"}
          </span>
          <span className="block italic">
            {lang === "hi" ? "स्वच्छ जल के लिए" : "for cleaner waters"}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 sm:mt-6 max-w-3xl text-xs sm:text-sm md:text-base leading-relaxed text-[#1B133C]/70">
          {lang === "hi"
            ? "बरगी से भेड़ाघाट तक जबलपुर के सभी घाटों की लाइव निगरानी करें। एनजीटी नाला डायवर्जन सिम्युलेट करें, सैटेलाइट से प्रदूषण स्कैन करें और तुरंत रिपोर्ट दर्ज करें।"
            : "Track Jabalpur's ghats from Bargi to Bhedaghat in real time. Simulate NGT drain diversions, auto-scan river plumes from satellite, and empower citizens with AI conservation intelligence — effortlessly."}
        </p>

        {/* CTA Button */}
        <button
          type="button"
          onClick={() => onNavigate("map")}
          className="mt-7 sm:mt-8 rounded-xl bg-[#FEFEFE] px-6 sm:px-8 py-3 sm:py-3.5 text-sm font-semibold text-[#1B133C] shadow-[0px_4px_12px_rgba(0,0,0,0.15)] hover:shadow-[0px_6px_16px_rgba(0,0,0,0.2)] transition-all duration-300 cursor-pointer"
        >
          {lang === "hi" ? "लाइव मानचित्र देखें" : "Explore Live Map"}
        </button>
      </div>
    </section>
  );
}
