import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getSupabaseServer } from "@/lib/supabase-server";

export interface NarmadaUser {
  id: string;
  email: string;
  fullName: string;
  role: "citizen" | "authority";
  ward: string;
}

const USERS_FILE = path.join(process.cwd(), "data", "users.json");

async function upsertLocalUser(user: Omit<NarmadaUser, "id">): Promise<NarmadaUser> {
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
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const fullName = String(body.fullName || "").trim();
    const role: "citizen" | "authority" =
      body.role === "authority" ? "authority" : "citizen";
    const ward = String(body.ward || "Jabalpur").trim();

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Name and email are required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServer();
    if (supabase) {
      const { data, error } = await supabase
        .from("narmada_users")
        .upsert(
          { email, full_name: fullName, role, ward },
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
            role: data.role,
            ward: data.ward,
          },
          backend: "supabase",
        });
      }
    }

    const localUser = await upsertLocalUser({ email, fullName, role, ward });
    return NextResponse.json({ user: localUser, backend: "local" });
  } catch {
    return NextResponse.json({ error: "Sign in failed" }, { status: 400 });
  }
}
