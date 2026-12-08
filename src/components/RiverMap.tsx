"use client";

import { useEffect, useRef, useState } from "react";
import type L from "leaflet";
import {
  DRAIN_HOTSPOTS,
  NARMADA_RIVER_PATH,
  type CitizenReport,
  type SimulatedGhat,
} from "@/lib/narmada-data";
import type { Lang } from "@/lib/i18n";
import { Satellite, Layers, Radar, CheckCircle2 } from "lucide-react";

export interface SatelliteFinding {
  id: string;
  zoneName: string;
  lat: number;
  lng: number;
  anomalyType: string;
  confidence: number;
  turbidityIndex: number;
}

interface RiverMapProps {
  ghats: SimulatedGhat[];
  interceptedDrains: string[];
  reports: CitizenReport[];
  selectedGhatId: string;
  onSelectGhat: (id: string) => void;
  lang: Lang;
  pickMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickCoords?: (coords: { lat: number; lng: number }) => void;
}

export default function RiverMap({
  ghats,
  interceptedDrains,
  reports,
  selectedGhatId,
  onSelectGhat,
  lang,
  pickMode = false,
  pickedCoords,
  onPickCoords,
}: RiverMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [mapStyle, setMapStyle] = useState<"satellite" | "street">("satellite");
  const [scanning, setScanning] = useState(false);
  const [scanFindings, setScanFindings] = useState<SatelliteFinding[]>([]);
  const [scanBanner, setScanBanner] = useState<string | null>(null);
  const [liveWeather, setLiveWeather] = useState<{
    temperatureC: number;
    precipitationMm: number;
    overflowRisk: string;
    source: string;
  } | null>(null);

  const hasGoogleKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    let mounted = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const leaflet = (await import("leaflet")).default;

      if (!mounted || !containerRef.current) return;

      const map = leaflet.map(containerRef.current, {
        center: [23.095, 79.885],
        zoom: 12,
        zoomControl: true,
      });

      const initialTile = leaflet
        .tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          {
            attribution: hasGoogleKey
              ? "Google Maps / Esri Satellite"
              : "Esri World Imagery",
            maxZoom: 18,
          }
        )
        .addTo(map);

      // Draw exact Narmada river channel + animated water-flow layers
      leaflet
        .polyline(NARMADA_RIVER_PATH, {
          color: "#0284c7",
          weight: 12,
          opacity: 0.28,
          lineCap: "round",
          lineJoin: "round",
        })
        .addTo(map);

      leaflet
        .polyline(NARMADA_RIVER_PATH, {
          color: "#0ea5e9",
          weight: 6,
          opacity: 0.6,
          lineCap: "round",
          lineJoin: "round",
        })
        .addTo(map);

      leaflet
        .polyline(NARMADA_RIVER_PATH, {
          color: "#e0f2fe",
          weight: 3.5,
          opacity: 0.95,
          dashArray: "12 18",
          lineCap: "round",
          className: "narmada-water-flow",
        })
        .addTo(map);

      const group = leaflet.layerGroup().addTo(map);
      mapRef.current = map;
      tileLayerRef.current = initialTile;
      layerGroupRef.current = group;
    }

    initMap();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [hasGoogleKey]);

  // Switch between Satellite & Street tiles cleanly
  useEffect(() => {
    async function switchTiles() {
      const map = mapRef.current;
      if (!map) return;
      const leaflet = (await import("leaflet")).default;

      if (tileLayerRef.current) {
        map.removeLayer(tileLayerRef.current);
      }

      const url =
        mapStyle === "satellite"
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

      const tile = leaflet
        .tileLayer(url, {
          attribution:
            mapStyle === "satellite"
              ? "Satellite Imagery"
              : "&copy; OpenStreetMap contributors",
          maxZoom: 18,
        })
        .addTo(map);
      tile.bringToBack();
      tileLayerRef.current = tile;
    }

    switchTiles();
  }, [mapStyle]);

  // Handle map click for pin-picking in Report mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handler = (e: L.LeafletMouseEvent) => {
      if (pickMode && onPickCoords) {
        onPickCoords({
          lat: Number(e.latlng.lat.toFixed(4)),
          lng: Number(e.latlng.lng.toFixed(4)),
        });
      }
    };

    map.on("click", handler);
    return () => {
      map.off("click", handler);
    };
  }, [pickMode, onPickCoords]);

  // Render markers whenever simulation state, reports, or satellite findings change
  useEffect(() => {
    let active = true;

    async function renderMarkers() {
      const group = layerGroupRef.current;
      if (!group) return;
      const leaflet = (await import("leaflet")).default;
      if (!active) return;

      group.clearLayers();

      // 1. Ghat Monitoring Stations
      for (const g of ghats) {
        const color =
          g.status === "Safe"
            ? "#10b981"
            : g.status === "Moderate"
              ? "#f59e0b"
              : "#ef4444";
        const isSelected = g.id === selectedGhatId;

        const marker = leaflet.circleMarker([g.lat, g.lng], {
          radius: isSelected ? 13 : 10,
          color: isSelected ? "#ffffff" : "#0f172a",
          weight: isSelected ? 3 : 2,
          fillColor: color,
          fillOpacity: 0.95,
        });

        const title = lang === "hi" ? g.nameHi : g.name;
        marker.bindPopup(
          `<div style="min-width:190px;font-family:sans-serif">
            <strong style="font-size:13px">${title}</strong><br/>
            <span style="color:${color};font-weight:700">Health: ${g.healthScore}/100 (${g.status})</span><br/>
            <small>DO: ${g.do} mg/L · BOD: ${g.bod} mg/L<br/>Fecal: ${g.fecalColiform} MPN/100ml</small>
          </div>`
        );

        marker.on("click", () => onSelectGhat(g.id));
        marker.addTo(group);
      }

      // 2. NGT Drain Hotspots
      const interceptedSet = new Set(interceptedDrains);
      for (const d of DRAIN_HOTSPOTS) {
        const isIntercepted = interceptedSet.has(d.id);
        const color = isIntercepted ? "#10b981" : "#dc2626";
        const name = lang === "hi" ? d.nameHi : d.name;

        const drainMarker = leaflet.circleMarker([d.lat, d.lng], {
          radius: 7,
          color: "#ffffff",
          weight: 1.5,
          fillColor: color,
          fillOpacity: isIntercepted ? 0.65 : 0.95,
        });

        drainMarker.bindPopup(
          `<div style="min-width:190px;font-family:sans-serif">
            <strong style="font-size:12px">${name}</strong><br/>
            <span style="color:${color};font-weight:700">${
              isIntercepted ? "DIVERTED TO STP ✓" : `UNTREATED (${d.flowMld} MLD)`
            }</span><br/>
            <small>${d.ward}</small>
          </div>`
        );
        drainMarker.addTo(group);
      }

      // 3. Citizen Reports
      for (const r of reports) {
        const repColor = r.status === "Resolved" ? "#14b8a6" : "#8b5cf6";
        const repMarker = leaflet.circleMarker([r.lat, r.lng], {
          radius: 6,
          color: "#ffffff",
          weight: 1.5,
          fillColor: repColor,
          fillOpacity: 0.92,
        });

        repMarker.bindPopup(
          `<div style="min-width:180px;font-family:sans-serif">
            <strong style="font-size:12px">📢 ${r.title}</strong><br/>
            <small>${r.category} · <b>${r.status}</b></small><br/>
            <small>By ${r.reporterName}</small>
          </div>`
        );
        repMarker.addTo(group);
      }

      // 4. Satellite Auto-Scan Anomaly Rings
      for (const s of scanFindings) {
        const ring = leaflet.circleMarker([s.lat, s.lng], {
          radius: 16,
          color: "#06b6d4",
          weight: 2.5,
          fillColor: "#22d3ee",
          fillOpacity: 0.28,
        });

        ring.bindPopup(
          `<div style="min-width:200px;font-family:sans-serif">
            <strong style="font-size:12px;color:#0e7490">🛰️ ${s.zoneName}</strong><br/>
            <small><b>${s.anomalyType}</b></small><br/>
            <small>Confidence: <b>${s.confidence}%</b> · Turbidity: <b>${s.turbidityIndex} NTU</b></small>
          </div>`
        );
        ring.addTo(group);
      }

      // 5. Picked location marker
      if (pickMode && pickedCoords) {
        leaflet
          .circleMarker([pickedCoords.lat, pickedCoords.lng], {
            radius: 9,
            color: "#1d4ed8",
            weight: 3,
            fillColor: "#60a5fa",
            fillOpacity: 0.9,
          })
          .addTo(group);
      }
    }

    renderMarkers();
    return () => {
      active = false;
    };
  }, [
    ghats,
    interceptedDrains,
    reports,
    scanFindings,
    selectedGhatId,
    lang,
    pickMode,
    pickedCoords,
    onSelectGhat,
  ]);

  const runSatelliteAutoScan = async () => {
    setScanning(true);
    setMapStyle("satellite");
    setScanBanner(null);

    try {
      const [res] = await Promise.all([
        fetch("/api/scan", { method: "POST" }),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
      if (res.ok) {
        const data = await res.json();
        setScanFindings(data.findings || []);
        if (data.liveWeather) {
          setLiveWeather(data.liveWeather);
        }
        setScanBanner(
          `Scan Complete: ${data.findings?.length ?? 0} hotspots · Jabalpur ${data.liveWeather?.temperatureC ?? "--"}°C, Rain ${data.liveWeather?.precipitationMm ?? 0}mm (${data.liveWeather?.overflowRisk ?? "Low"} Overflow Risk)`
        );
      }
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="relative w-full h-[440px] md:h-[500px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900">
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Top-Right Controls: Satellite Auto-Scan + Layer Toggle */}
      <div className="absolute top-3 right-3 z-[400] flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() =>
            setMapStyle((prev) => (prev === "satellite" ? "street" : "satellite"))
          }
          className="bg-slate-900/90 hover:bg-slate-900 text-white backdrop-blur px-3 py-1.5 rounded-xl border border-white/20 text-xs font-semibold flex items-center gap-1.5 shadow-md cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          {mapStyle === "satellite" ? "Street View" : "Satellite View"}
        </button>

        <button
          type="button"
          onClick={runSatelliteAutoScan}
          disabled={scanning}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md disabled:opacity-70 cursor-pointer"
        >
          {scanning ? (
            <>
              <Radar className="w-3.5 h-3.5 animate-spin" />
              Scanning Narmada...
            </>
          ) : (
            <>
              <Satellite className="w-3.5 h-3.5" />
              Auto-Scan Satellite
            </>
          )}
        </button>
      </div>

      {/* Scanning Sweep Overlay */}
      {scanning && (
        <div className="absolute inset-0 z-[350] pointer-events-none bg-cyan-500/10 border-2 border-cyan-400/60 animate-pulse flex items-center justify-center">
          <div className="bg-slate-900/90 text-cyan-300 px-4 py-2 rounded-full text-xs font-semibold border border-cyan-400/40 flex items-center gap-2 shadow-lg">
            <Radar className="w-4 h-4 animate-spin" />
            Analyzing spectral turbidity & drain plumes across Jabalpur...
          </div>
        </div>
      )}

      {/* Scan Complete Banner */}
      {scanBanner && !scanning && (
        <div className="absolute top-14 right-3 z-[400] bg-emerald-950/90 text-emerald-100 border border-emerald-500/40 px-3 py-2 rounded-xl text-xs font-medium flex flex-col gap-0.5 shadow-md max-w-xs">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{scanBanner}</span>
          </div>
          {liveWeather && (
            <span className="text-[10px] text-cyan-300 pl-5">
              Source: {liveWeather.source}
            </span>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur px-3 py-2 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 text-xs font-medium text-slate-700">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Safe Ghat
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Moderate
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Critical / Drain
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500 inline-block" /> Report
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> Satellite Scan
        </span>
      </div>

      {pickMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[400] bg-blue-600 text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-md">
          Click anywhere on the map to pin the pollution spot
        </div>
      )}
    </div>
  );
}
