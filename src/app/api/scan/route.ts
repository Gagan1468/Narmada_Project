import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { addReportMemory } from "@/lib/mem0";
import { checkRateLimit, getClientIp } from "@/lib/security";

export interface SatelliteAnomaly {
  id: string;
  zoneName: string;
  lat: number;
  lng: number;
  anomalyType: string;
  confidence: number;
  turbidityIndex: number;
}

export interface LiveWeatherTelemetry {
  temperatureC: number;
  precipitationMm: number;
  windKmh: number;
  overflowRisk: "Low" | "Elevated" | "High";
  source: string;
}

const SATELLITE_FINDINGS: SatelliteAnomaly[] = [
  {
    id: "sat-1",
    zoneName: "Gwarighat Drain Outfall Plume",
    lat: 23.1059,
    lng: 79.9298,
    anomalyType: "High-Turbidity Sewage Plume (Calibrated Baseline)",
    confidence: 94,
    turbidityIndex: 24.6,
  },
  {
    id: "sat-2",
    zoneName: "Omti Nallah Bypass Channel",
    lat: 23.1091,
    lng: 79.9136,
    anomalyType: "Untreated Dark Discharge Corridor",
    confidence: 91,
    turbidityIndex: 27.1,
  },
  {
    id: "sat-3",
    zoneName: "Khandari Confluence Sediment Fan",
    lat: 23.1046,
    lng: 79.8915,
    anomalyType: "Stormwater + Sewer Mixing Zone",
    confidence: 88,
    turbidityIndex: 21.8,
  },
  {
    id: "sat-4",
    zoneName: "Tilwara Bank Plastic & Algae Cluster",
    lat: 23.1081,
    lng: 79.8744,
    anomalyType: "Surface Eutrophication & Solid Waste Reflectance",
    confidence: 83,
    turbidityIndex: 16.4,
  },
];

async function fetchJabalpurLiveWeather(): Promise<LiveWeatherTelemetry> {
  try {
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=23.1815&longitude=79.9864&current=temperature_2m,precipitation,wind_speed_10m",
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      const temp = Number(data?.current?.temperature_2m ?? 26);
      const precip = Number(data?.current?.precipitation ?? 0);
      const wind = Number(data?.current?.wind_speed_10m ?? 6);
      const overflowRisk: LiveWeatherTelemetry["overflowRisk"] =
        precip >= 5 ? "High" : precip > 0.5 ? "Elevated" : "Low";

      return {
        temperatureC: temp,
        precipitationMm: precip,
        windKmh: wind,
        overflowRisk,
        source: "Open-Meteo Live (Jabalpur)",
      };
    }
  } catch {
    // fallback below
  }
  return {
    temperatureC: 27.4,
    precipitationMm: 0,
    windKmh: 7.2,
    overflowRisk: "Low",
    source: "Jabalpur Baseline",
  };
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`scan:${ip}`, 15, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const [liveWeather] = await Promise.all([fetchJabalpurLiveWeather()]);

  const supabase = getSupabaseServer();
  let savedToSupabase = false;

  if (supabase) {
    const rows = SATELLITE_FINDINGS.map((f) => ({
      zone_name: f.zoneName,
      lat: f.lat,
      lng: f.lng,
      anomaly_type: f.anomalyType,
      confidence: f.confidence,
      turbidity_index: f.turbidityIndex,
    }));
    const { error } = await supabase.from("satellite_scans").insert(rows);
    savedToSupabase = !error;
  }

  const summaryFact = `Satellite & Weather Scan for Jabalpur Narmada: Temp ${liveWeather.temperatureC}°C, Precip ${liveWeather.precipitationMm}mm (Overflow Risk: ${liveWeather.overflowRisk}). Top hotspots: Omti Nallah Bypass Channel (27.1 NTU) & Gwarighat Drain Outfall Plume (24.6 NTU).`;
  const mem0Synced = await addReportMemory(summaryFact);

  return NextResponse.json({
    scannedAt: new Date().toISOString(),
    findings: SATELLITE_FINDINGS,
    liveWeather,
    savedToSupabase,
    mem0Synced,
  });
}
