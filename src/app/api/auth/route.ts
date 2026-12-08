import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getSupabaseServer } from "@/lib/supabase-server";
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  getClientIp,
  sanitizeText,
  signAdminToken,
} from "@/lib/security";

export interface NarmadaUser {
  id: string;
  email: string;
  fullName: string;
  role: "citizen" | "admin";
  ward: string;
}

const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || "admin@narmadawatch.in").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "narmada2026";

const DATA_BASE = process.env.VERCEL ? "/tmp/narmada-data" : path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_BASE, "users.json");

async function upsertLocalUser(user: Omit<NarmadaUser, "id">): Promise<NarmadaUser> {
  try {
    await fs.mkdir(path.dirname(USERS_FILE), { recursive: true });
    let users: NarmadaUser[] = [];
    try {
      users = JSON.parse(await fs.readFile(USERS_FILE, "utf-8"));
    } catch {
      users = [];
    }
    const existing = users.find((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (existing) {
      existing.fullName = user.fullName;
      existing.role = user.role;
      existing.ward = user.ward;
      await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
      return existing;
    }
    const created: NarmadaUser = { id: `usr-${Date.now()}`, ...user };
    users.push(created);
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
    return created;
  } catch {
    return { id: `usr-${Date.now()}`, ...user };
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`auth:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const email = sanitizeText(body.email, 120).toLowerCase();
    const password = String(body.password || "").slice(0, 100);
    const isAdminAttempt = Boolean(body.isAdmin);

    if (isAdminAttempt || email === "admin" || email === ADMIN_USERNAME) {
      const validUser = email === "admin" || email === ADMIN_USERNAME;
      if (!validUser || password !== ADMIN_PASSWORD) {
        return NextResponse.json(
          { error: "Invalid admin username or password" },
          { status: 401 }
        );
      }

      const token = signAdminToken(ADMIN_USERNAME);
      const res = NextResponse.json({
        user: {
          id: "admin-narmada-1",
          email: ADMIN_USERNAME,
          fullName: "NGT Admin",
          role: "admin" as const,
          ward: "Jabalpur HQ",
        },
        backend: "admin",
      });

      res.cookies.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
      });
      return res;
    }

    const fullName = sanitizeText(body.fullName, 80);
    const ward = sanitizeText(body.ward || "Jabalpur", 80);

    if (!email || !fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid name and email are required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServer();
    if (supabase) {
      const { data, error } = await supabase
        .from("narmada_users")
        .upsert(
          { email, full_name: fullName, role: "citizen", ward },
          { onConflict: "email" }
        )
        .select()
        .single();

      if (!error && data) {
        return NextResponse.json({
          user: {
            id: data.id,
            email: data.email,
            fullName: data.full_name,
            role: "citizen" as const,
            ward: data.ward,
          },
          backend: "supabase",
        });
      }
    }

    const localUser = await upsertLocalUser({
      email,
      fullName,
      role: "citizen",
      ward,
    });
    return NextResponse.json({ user: localUser, backend: "local" });
  } catch {
    return NextResponse.json({ error: "Sign in failed" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
