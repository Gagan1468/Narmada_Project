import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { addReportMemory } from "@/lib/mem0";

export interface SatelliteAnomaly {
  id: string;
  zoneName: string;
  lat: number;
  lng: number;
  anomalyType: string;
  confidence: number;
  turbidityIndex: number;
}

const SATELLITE_FINDINGS: SatelliteAnomaly[] = [
  {
    id: "sat-1",
    zoneName: "Gwarighat Drain Outfall Plume",
    lat: 23.1059,
    lng: 79.9298,
    anomalyType: "High-Turbidity Sewage Plume (Spectral Band B4/B3)",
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

export async function POST() {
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

  // Teach Mem0 about the latest satellite scan
  const summaryFact = `Satellite Auto-Scan along Jabalpur Narmada detected ${SATELLITE_FINDINGS.length} anomalies: highest turbidity at Omti Nallah Bypass Channel (27.1 NTU, 91% confidence) and Gwarighat Drain Outfall Plume (24.6 NTU, 94% confidence).`;
  const mem0Synced = await addReportMemory(summaryFact);

  return NextResponse.json({
    scannedAt: new Date().toISOString(),
    findings: SATELLITE_FINDINGS,
    savedToSupabase,
    mem0Synced,
  });
}
