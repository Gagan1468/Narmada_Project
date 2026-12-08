import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import type { CitizenReport } from "@/lib/narmada-data";
import { getSupabaseServer } from "@/lib/supabase-server";
import { addReportMemory } from "@/lib/mem0";
import {
  checkRateLimit,
  clampJabalpurCoord,
  getClientIp,
  isValidAdminRequest,
  sanitizeImageDataUrl,
  sanitizeText,
} from "@/lib/security";

const DATA_DIR = process.env.VERCEL ? "/tmp/narmada-data" : path.join(process.cwd(), "data");
const REPORTS_FILE = path.join(DATA_DIR, "reports.json");

const SEED_REPORTS: CitizenReport[] = [
  {
    id: "rep-101",
    title: "Dark greywater discharge near Gwarighat South steps",
    category: "Untreated Drain",
    ghatId: "gwarighat",
    ghatName: "Gwarighat Main",
    lat: 23.1058,
    lng: 79.9295,
    description:
      "Observed foul-smelling drain water bypassing the side channel into the main bathing area around 7:30 AM.",
    reporterName: "Aarav Tiwari",
    severity: "High",
    status: "To Be Resolved",
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    upvotes: 19,
  },
  {
    id: "rep-102",
    title: "Plastic & flower waste pileup at Tilwara Ghat bank",
    category: "Ritual / Idol Waste",
    ghatId: "tilwara",
    ghatName: "Tilwara Ghat",
    lat: 23.1082,
    lng: 79.8741,
    description:
      "Polythene bags and leftover puja material accumulating along the shallow bank near the boat jetty.",
    reporterName: "Priya Patel",
    severity: "Medium",
    status: "To Be Resolved",
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    upvotes: 12,
  },
  {
    id: "rep-103",
    title: "Omti Nallah interceptor weir overflowing",
    category: "Untreated Drain",
    ghatId: "jilahari",
    ghatName: "Jilahari Ghat",
    lat: 23.1092,
    lng: 79.9135,
    description:
      "Silted weir causing untreated flow to spill over toward Jilahari downstream stretch.",
    reporterName: "Rohan Dubey",
    severity: "High",
    status: "Unresolved",
    createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    upvotes: 27,
  },
  {
    id: "rep-104",
    title: "Tourist plastic bottles near Bhedaghat Dhuandhar steps",
    category: "Solid Waste / Plastic",
    ghatId: "bhedaghat",
    ghatName: "Bhedaghat / Dhuandhar",
    lat: 23.1282,
    lng: 79.8012,
    description:
      "Overflowing dustbin near the lower viewing deck; bottles washing into the marble gorge.",
    reporterName: "Neha Verma",
    severity: "Low",
    status: "Resolved",
    createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    upvotes: 8,
  },
];

function normalizeStatus(raw: unknown): CitizenReport["status"] {
  if (raw === "Resolved") return "Resolved";
  if (raw === "To Be Resolved" || raw === "Verified" || raw === "Action Assigned") {
    return "To Be Resolved";
  }
  return "Unresolved";
}

async function readLocalReports(): Promise<CitizenReport[]> {
  try {
    const raw = await fs.readFile(REPORTS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CitizenReport[];
    return parsed.map((r) => ({ ...r, status: normalizeStatus(r.status) }));
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(REPORTS_FILE, JSON.stringify(SEED_REPORTS, null, 2), "utf-8");
    return SEED_REPORTS;
  }
}

async function writeLocalReports(reports: CitizenReport[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(REPORTS_FILE, JSON.stringify(reports, null, 2), "utf-8");
}

function mapRowToReport(row: Record<string, unknown>): CitizenReport {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as CitizenReport["category"],
    ghatId: String(row.ghat_id),
    ghatName: String(row.ghat_name),
    lat: Number(row.lat),
    lng: Number(row.lng),
    description: String(row.description || ""),
    reporterName: String(row.reporter_name || "Jabalpur Citizen"),
    severity: row.severity as CitizenReport["severity"],
    status: normalizeStatus(row.status),
    createdAt: String(row.created_at),
    upvotes: Number(row.upvotes || 1),
    imageDataUrl: typeof row.image_data_url === "string" ? row.image_data_url : undefined,
  };
}

export async function GET() {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from("pollution_reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      if (data.length === 0) {
        const seedRows = SEED_REPORTS.map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          ghat_id: r.ghatId,
          ghat_name: r.ghatName,
          lat: r.lat,
          lng: r.lng,
          description: r.description,
          reporter_name: r.reporterName,
          severity: r.severity,
          status: r.status,
          upvotes: r.upvotes,
          created_at: r.createdAt,
        }));
        await supabase.from("pollution_reports").insert(seedRows);
        return NextResponse.json({ reports: SEED_REPORTS, backend: "supabase" });
      }
      return NextResponse.json({
        reports: data.map(mapRowToReport),
        backend: "supabase",
      });
    }
  }

  const reports = await readLocalReports();
  return NextResponse.json({ reports, backend: "local" });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`reports:post:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before submitting again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();

    const newReport: CitizenReport = {
      id: `rep-${Date.now()}`,
      title: sanitizeText(body.title || "Pollution incident reported", 120),
      category: body.category || "Untreated Drain",
      ghatId: sanitizeText(body.ghatId || "gwarighat", 40),
      ghatName: sanitizeText(body.ghatName || "Gwarighat Main", 80),
      lat: clampJabalpurCoord(body.lat, 22.8, 23.3, 23.1068),
      lng: clampJabalpurCoord(body.lng, 79.6, 80.2, 79.9277),
      description: sanitizeText(body.description || "", 500),
      reporterName: sanitizeText(body.reporterName || "Jabalpur Citizen", 60),
      severity: body.severity || "High",
      status: "Unresolved",
      createdAt: new Date().toISOString(),
      upvotes: 1,
      imageDataUrl: sanitizeImageDataUrl(body.imageDataUrl),
    };

    const memoryFact = `Citizen Report at ${newReport.ghatName} (${newReport.lat}, ${newReport.lng}): [${newReport.severity} ${newReport.category}] "${newReport.title}". ${newReport.description} Reported by ${newReport.reporterName}.`;
    const mem0Synced = await addReportMemory(memoryFact);

    const supabase = getSupabaseServer();
    if (supabase) {
      const { error } = await supabase.from("pollution_reports").insert({
        id: newReport.id,
        title: newReport.title,
        category: newReport.category,
        ghat_id: newReport.ghatId,
        ghat_name: newReport.ghatName,
        lat: newReport.lat,
        lng: newReport.lng,
        description: newReport.description,
        reporter_name: newReport.reporterName,
        reporter_email: body.reporterEmail || null,
        severity: newReport.severity,
        status: newReport.status,
        upvotes: newReport.upvotes,
        image_data_url: newReport.imageDataUrl || null,
        mem0_synced: mem0Synced,
        created_at: newReport.createdAt,
      });

      if (!error) {
        const { data } = await supabase
          .from("pollution_reports")
          .select("*")
          .order("created_at", { ascending: false });
        return NextResponse.json(
          {
            report: newReport,
            reports: data ? data.map(mapRowToReport) : [newReport],
            backend: "supabase",
            mem0Synced,
          },
          { status: 201 }
        );
      }
    }

    const reports = await readLocalReports();
    const updated = [newReport, ...reports];
    await writeLocalReports(updated);

    return NextResponse.json(
      { report: newReport, reports: updated, backend: "local", mem0Synced },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid report payload" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`reports:patch:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { id, status, upvote } = body as {
      id: string;
      status?: CitizenReport["status"];
      upvote?: boolean;
    };

    if (status && !isValidAdminRequest(req)) {
      return NextResponse.json(
        { error: "Admin session required to change report status" },
        { status: 403 }
      );
    }

    const supabase = getSupabaseServer();
    if (supabase) {
      const { data: existing } = await supabase
        .from("pollution_reports")
        .select("*")
        .eq("id", id)
        .single();

      if (existing) {
        await supabase
          .from("pollution_reports")
          .update({
            status: status ?? existing.status,
            upvotes: upvote ? Number(existing.upvotes || 0) + 1 : existing.upvotes,
          })
          .eq("id", id);

        if (status) {
          await addReportMemory(
            `Admin update for ${existing.ghat_name} report "${existing.title}": status changed to ${status}.`
          );
        }

        const { data } = await supabase
          .from("pollution_reports")
          .select("*")
          .order("created_at", { ascending: false });

        return NextResponse.json({
          reports: data ? data.map(mapRowToReport) : [],
          backend: "supabase",
        });
      }
    }

    const reports = await readLocalReports();
    const updated = reports.map((r) => {
      if (r.id !== id) return r;
      return {
        ...r,
        status: status ?? r.status,
        upvotes: upvote ? r.upvotes + 1 : r.upvotes,
      };
    });

    await writeLocalReports(updated);
    return NextResponse.json({ reports: updated, backend: "local" });
  } catch {
    return NextResponse.json({ error: "Failed to update report" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!isValidAdminRequest(req)) {
    return NextResponse.json(
      { error: "Admin session required to delete reports" },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing report id" }, { status: 400 });
    }

    const supabase = getSupabaseServer();
    if (supabase) {
      await supabase.from("pollution_reports").delete().eq("id", id);
      const { data } = await supabase
        .from("pollution_reports")
        .select("*")
        .order("created_at", { ascending: false });
      return NextResponse.json({
        reports: data ? data.map(mapRowToReport) : [],
        backend: "supabase",
      });
    }

    const reports = await readLocalReports();
    const updated = reports.filter((r) => r.id !== id);
    await writeLocalReports(updated);
    return NextResponse.json({ reports: updated, backend: "local" });
  } catch {
    return NextResponse.json({ error: "Failed to delete report" }, { status: 400 });
  }
}
