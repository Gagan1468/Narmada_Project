"use client";

import { useState } from "react";
import { X, ShieldCheck, Lock } from "lucide-react";

export interface SignedInUser {
  id: string;
  email: string;
  fullName: string;
  role: "citizen" | "admin";
  ward: string;
}

interface SignInModalProps {
  open: boolean;
  initialMode?: "signin" | "signup";
  onClose: () => void;
  onSignedIn: (user: SignedInUser) => void;
}

export default function SignInModal({
  open,
  initialMode = "signin",
  onClose,
  onSignedIn,
}: SignInModalProps) {
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "admin">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ward, setWard] = useState("Gwarighat · Ward 54");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const isAdminTab = authMode === "admin";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: isAdminTab ? "NGT Admin" : fullName || email.split("@")[0],
          email,
          password,
          isAdmin: isAdminTab,
          ward,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        return;
      }
      onSignedIn(data.user);
      onClose();
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#1B133C]/50 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white shadow-[0_20px_60px_rgba(27,19,60,0.25)] w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 text-[#1B133C]/50 hover:text-[#1B133C] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-1">
          <img
            src="/logo.png"
            alt="NarmadaWatch Logo"
            className="w-10 h-10 rounded-xl object-cover border border-[#1B133C]/10"
          />
          <div>
            <h2 className="font-['Instrument_Serif'] text-2xl text-[#1B133C]">
              {isAdminTab
                ? "Admin Command Access"
                : authMode === "signup"
                  ? "Join NarmadaWatch"
                  : "Sign In to NarmadaWatch"}
            </h2>
            <p className="text-xs text-[#1B133C]/60">
              {isAdminTab
                ? "Restricted to predefined NGT Admin credentials"
                : "Saved to Supabase for live reporting & tracking"}
            </p>
          </div>
        </div>

        {/* Same Modal Tabs: Sign In | Sign Up | Admin */}
        <div className="grid grid-cols-3 gap-1 bg-[#F7F6FB] p-1 rounded-xl mt-4 border border-[#1B133C]/10">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAuthMode("signin");
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              authMode === "signin"
                ? "bg-white text-[#1B133C] shadow-xs"
                : "text-[#1B133C]/65"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAuthMode("signup");
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              authMode === "signup"
                ? "bg-white text-[#1B133C] shadow-xs"
                : "text-[#1B133C]/65"
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAuthMode("admin");
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1 ${
              authMode === "admin"
                ? "bg-[#1B133C] text-white shadow-xs"
                : "text-[#1B133C]/65"
            }`}
          >
            <Lock className="w-3 h-3" />
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
          {!isAdminTab && (
            <div>
              <label className="block text-xs font-semibold text-[#1B133C] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Aarav Tiwari"
                className="w-full rounded-xl border border-[#1B133C]/15 bg-[#F7F6FB] px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1B133C] mb-1">
              {isAdminTab ? "Admin Username *" : "Email Address *"}
            </label>
            <input
              type={isAdminTab ? "text" : "email"}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isAdminTab ? "admin@narmadawatch.in" : "you@jabalpur.in"}
              className="w-full rounded-xl border border-[#1B133C]/15 bg-[#F7F6FB] px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
            />
          </div>

          {isAdminTab ? (
            <div>
              <label className="block text-xs font-semibold text-[#1B133C] mb-1">
                Admin Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#1B133C]/15 bg-[#F7F6FB] px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
              />
              <p className="text-[11px] text-[#1B133C]/55 mt-1">
                Demo Admin: <b>admin@narmadawatch.in</b> / <b>narmada2026</b>
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#1B133C] mb-1">
                Jabalpur Ward / Zone
              </label>
              <input
                type="text"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full rounded-xl border border-[#1B133C]/15 bg-[#F7F6FB] px-3 py-2 text-sm text-[#1B133C] focus:outline-none focus:ring-2 focus:ring-[#1B133C]/30"
              />
            </div>
          )}

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#1B133C] hover:bg-[#1B133C]/90 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4 text-orange-400" />
            {loading
              ? "Verifying..."
              : isAdminTab
                ? "Unlock Admin Access"
                : "Continue to NarmadaWatch"}
          </button>
        </form>
      </div>
    </div>
  );
}
