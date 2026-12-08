export type GhatStatus = "Safe" | "Moderate" | "Critical";

export interface GhatStation {
  id: string;
  name: string;
  nameHi: string;
  lat: number;
  lng: number;
  kmFromBargi: number;
  description: string;
  descriptionHi: string;
  // Baseline current readings (before simulator interventions)
  do: number; // Dissolved Oxygen (mg/L) - CPCB safe >= 5.0
  bod: number; // Biochemical Oxygen Demand (mg/L) - CPCB bathing <= 3.0
  ph: number;
  turbidity: number; // NTU
  fecalColiform: number; // MPN/100ml - CPCB bathing <= 500
  dailyTrend: { day: string; bod: number; do: number; health: number }[];
}

export interface DrainHotspot {
  id: string;
  name: string;
  nameHi: string;
  ward: string;
  lat: number;
  lng: number;
  flowMld: number; // Million Liters per Day
  severity: "Critical" | "High" | "Moderate";
  issueType: string;
  issueTypeHi: string;
  ngtFlagged: boolean;
  affectedGhatIds: string[];
  bodImpact: number; // mg/L added downstream
  doPenalty: number; // mg/L DO depleted
  fecalImpact: number; // MPN/100ml added
  estimatedCostCr: number; // INR Crores to intercept & divert to STP
}

export interface CitizenReport {
  id: string;
  title: string;
  category:
    | "Untreated Drain"
    | "Solid Waste / Plastic"
    | "Ritual / Idol Waste"
    | "Industrial / Foam";
  ghatId: string;
  ghatName: string;
  lat: number;
  lng: number;
  description: string;
  reporterName: string;
  severity: "High" | "Medium" | "Low";
  status: "Reported" | "Verified" | "Action Assigned" | "Resolved";
  createdAt: string;
  upvotes: number;
  imageDataUrl?: string;
}

export const NARMADA_RIVER_PATH: [number, number][] = [
  [22.9416, 79.9234], // Bargi Dam
  [23.015, 79.932],
  [23.068, 79.935],
  [23.1068, 79.9277], // Gwarighat
  [23.1079, 79.9082], // Jilahari Ghat
  [23.1065, 79.891],
  [23.1087, 79.8732], // Tilwara Ghat
  [23.1128, 79.8256], // Lamhetaghat
  [23.1288, 79.8002], // Bhedaghat / Dhuandhar
  [23.138, 79.775],
];

export const GHAT_STATIONS: GhatStation[] = [
  {
    id: "bargi",
    name: "Bargi Dam Outflow",
    nameHi: "बरगी बांध बहिर्वाह",
    lat: 22.9416,
    lng: 79.9234,
    kmFromBargi: 0,
    description: "Clean upstream reservoir baseline before entering Jabalpur urban stretch.",
    descriptionHi: "जबलपुर शहरी क्षेत्र में प्रवेश से पहले स्वच्छ अपस्ट्रीम जलाशय आधार।",
    do: 8.2,
    bod: 1.4,
    ph: 7.4,
    turbidity: 4.2,
    fecalColiform: 45,
    dailyTrend: [
      { day: "Mon", bod: 1.3, do: 8.3, health: 93 },
      { day: "Tue", bod: 1.4, do: 8.1, health: 92 },
      { day: "Wed", bod: 1.5, do: 8.2, health: 91 },
      { day: "Thu", bod: 1.4, do: 8.2, health: 92 },
      { day: "Fri", bod: 1.3, do: 8.4, health: 94 },
      { day: "Sat", bod: 1.4, do: 8.2, health: 92 },
      { day: "Sun", bod: 1.4, do: 8.2, health: 92 },
    ],
  },
  {
    id: "gwarighat",
    name: "Gwarighat Main",
    nameHi: "ग्वारीघाट मुख्य",
    lat: 23.1068,
    lng: 79.9277,
    kmFromBargi: 21,
    description: "Major pilgrimage ghat impacted by unlinked colony drains & evening aarti waste.",
    descriptionHi: "प्रमुख तीर्थ घाट जो अनलिंक्ड कॉलोनी नालों और कचरे से प्रभावित है।",
    do: 5.3,
    bod: 6.8,
    ph: 7.8,
    turbidity: 18.5,
    fecalColiform: 1850,
    dailyTrend: [
      { day: "Mon", bod: 6.1, do: 5.6, health: 56 },
      { day: "Tue", bod: 6.4, do: 5.5, health: 54 },
      { day: "Wed", bod: 7.0, do: 5.2, health: 50 },
      { day: "Thu", bod: 6.7, do: 5.4, health: 53 },
      { day: "Fri", bod: 6.5, do: 5.4, health: 54 },
      { day: "Sat", bod: 7.2, do: 5.1, health: 49 },
      { day: "Sun", bod: 6.8, do: 5.3, health: 52 },
    ],
  },
  {
    id: "jilahari",
    name: "Jilahari Ghat",
    nameHi: "जिलहरी घाट",
    lat: 23.1079,
    lng: 79.9082,
    kmFromBargi: 24,
    description: "Downstream of Gwarighat & Omti Nallah inflow; elevated BOD & coliform.",
    descriptionHi: "ग्वारीघाट और ओमती नाला संगम के नीचे; उच्च बीओडी और कोलीफॉर्म स्तर।",
    do: 4.8,
    bod: 7.6,
    ph: 7.9,
    turbidity: 22.0,
    fecalColiform: 2400,
    dailyTrend: [
      { day: "Mon", bod: 7.2, do: 5.0, health: 47 },
      { day: "Tue", bod: 7.4, do: 4.9, health: 46 },
      { day: "Wed", bod: 7.9, do: 4.7, health: 43 },
      { day: "Thu", bod: 7.5, do: 4.9, health: 45 },
      { day: "Fri", bod: 7.6, do: 4.8, health: 45 },
      { day: "Sat", bod: 7.8, do: 4.7, health: 44 },
      { day: "Sun", bod: 7.6, do: 4.8, health: 45 },
    ],
  },
  {
    id: "tilwara",
    name: "Tilwara Ghat",
    nameHi: "तिलवारा घाट",
    lat: 23.1087,
    lng: 79.8732,
    kmFromBargi: 28,
    description: "Receives Khandari drain load; moderate turbidity & ritual waste accumulation.",
    descriptionHi: "खंडारी नाला भार प्राप्त करता है; मध्यम गंदलापन और अपशिष्ट जमाव।",
    do: 5.1,
    bod: 7.1,
    ph: 7.7,
    turbidity: 20.4,
    fecalColiform: 2100,
    dailyTrend: [
      { day: "Mon", bod: 6.8, do: 5.3, health: 50 },
      { day: "Tue", bod: 7.0, do: 5.2, health: 49 },
      { day: "Wed", bod: 7.3, do: 5.0, health: 47 },
      { day: "Thu", bod: 7.1, do: 5.1, health: 48 },
      { day: "Fri", bod: 6.9, do: 5.2, health: 49 },
      { day: "Sat", bod: 7.4, do: 4.9, health: 46 },
      { day: "Sun", bod: 7.1, do: 5.1, health: 48 },
    ],
  },
  {
    id: "lamheta",
    name: "Lamhetaghat",
    nameHi: "लम्हेटाघाट",
    lat: 23.1128,
    lng: 79.8256,
    kmFromBargi: 34,
    description: "Natural dilution & rocky bed oxygenation begins reducing organic load.",
    descriptionHi: "प्राकृतिक तनुकरण और चट्टानी तल से ऑक्सीजन स्तर में सुधार।",
    do: 6.3,
    bod: 4.5,
    ph: 7.5,
    turbidity: 12.1,
    fecalColiform: 780,
    dailyTrend: [
      { day: "Mon", bod: 4.3, do: 6.4, health: 70 },
      { day: "Tue", bod: 4.5, do: 6.3, health: 68 },
      { day: "Wed", bod: 4.8, do: 6.1, health: 66 },
      { day: "Thu", bod: 4.5, do: 6.3, health: 68 },
      { day: "Fri", bod: 4.4, do: 6.4, health: 69 },
      { day: "Sat", bod: 4.7, do: 6.2, health: 67 },
      { day: "Sun", bod: 4.5, do: 6.3, health: 68 },
    ],
  },
  {
    id: "bhedaghat",
    name: "Bhedaghat / Dhuandhar",
    nameHi: "भेड़ाघाट / धुआंधार",
    lat: 23.1288,
    lng: 79.8002,
    kmFromBargi: 39,
    description: "Dhuandhar waterfall aeration boosts DO; tourist greywater remains a localized risk.",
    descriptionHi: "धुआंधार जलप्रपात ऑक्सीजन बढ़ाता है; पर्यटन अपशिष्ट स्थानीय जोखिम है।",
    do: 7.4,
    bod: 2.9,
    ph: 7.4,
    turbidity: 8.6,
    fecalColiform: 320,
    dailyTrend: [
      { day: "Mon", bod: 2.8, do: 7.5, health: 82 },
      { day: "Tue", bod: 2.9, do: 7.4, health: 81 },
      { day: "Wed", bod: 3.1, do: 7.3, health: 79 },
      { day: "Thu", bod: 2.9, do: 7.4, health: 81 },
      { day: "Fri", bod: 2.8, do: 7.5, health: 82 },
      { day: "Sat", bod: 3.2, do: 7.2, health: 78 },
      { day: "Sun", bod: 2.9, do: 7.4, health: 81 },
    ],
  },
];

export const DRAIN_HOTSPOTS: DrainHotspot[] = [
  {
    id: "drain-gwarighat",
    name: "Gwarighat Nallah (Untreated)",
    nameHi: "ग्वारीघाट नाला (अनुपचारित)",
    ward: "Ward 54 · Gwarighat",
    lat: 23.1055,
    lng: 79.931,
    flowMld: 14.5,
    severity: "Critical",
    issueType: "Unlinked household sewer connections discharging directly near ghat steps",
    issueTypeHi: "घाट के पास सीधे गिरने वाले अनलिंक्ड घरेलू सीवर कनेक्शन",
    ngtFlagged: true,
    affectedGhatIds: ["gwarighat", "jilahari", "tilwara"],
    bodImpact: 2.2,
    doPenalty: 1.0,
    fecalImpact: 780,
    estimatedCostCr: 4.8,
  },
  {
    id: "drain-omti",
    name: "Omti Nallah Diversion Gap",
    nameHi: "ओमती नाला डायवर्जन गैप",
    ward: "Ward 48 · South Civil Lines / Narmada Link",
    lat: 23.1095,
    lng: 79.914,
    flowMld: 18.2,
    severity: "Critical",
    issueType: "NGT-flagged interceptor weir bypass during peak flow",
    issueTypeHi: "पीक फ्लो के दौरान एनजीटी द्वारा चिह्नित इंटरसेप्टर वियर बाईपास",
    ngtFlagged: true,
    affectedGhatIds: ["jilahari", "tilwara", "lamheta"],
    bodImpact: 2.6,
    doPenalty: 1.2,
    fecalImpact: 920,
    estimatedCostCr: 7.2,
  },
  {
    id: "drain-khandari",
    name: "Khandari Drain Confluence",
    nameHi: "खंडारी नाला संगम",
    ward: "Ward 57 · Tilwara Road",
    lat: 23.104,
    lng: 79.892,
    flowMld: 22.0,
    severity: "Critical",
    issueType: "Mixed stormwater + untreated sewage overflow into river channel",
    issueTypeHi: "नदी में मिश्रित बरसाती पानी और अनुपचारित सीवेज ओवरफ्लो",
    ngtFlagged: true,
    affectedGhatIds: ["tilwara", "lamheta", "bhedaghat"],
    bodImpact: 2.4,
    doPenalty: 1.1,
    fecalImpact: 850,
    estimatedCostCr: 8.5,
  },
  {
    id: "drain-polipathar",
    name: "Polipathar Sewer Overflow",
    nameHi: "पोलीपाथर सीवर ओवरफ्लो",
    ward: "Ward 52 · Polipathar",
    lat: 23.111,
    lng: 79.921,
    flowMld: 9.8,
    severity: "High",
    issueType: "Incomplete house-to-sewer trunk line hookups",
    issueTypeHi: "अधूरे घर-से-सीवर ट्रंक लाइन कनेक्शन",
    ngtFlagged: true,
    affectedGhatIds: ["gwarighat", "jilahari"],
    bodImpact: 1.4,
    doPenalty: 0.7,
    fecalImpact: 520,
    estimatedCostCr: 3.1,
  },
  {
    id: "drain-tilwara-waste",
    name: "Tilwara Ritual & Plastic Zone",
    nameHi: "तिलवारा पूजन एवं प्लास्टिक क्षेत्र",
    ward: "Ward 58 · Tilwara",
    lat: 23.1075,
    lng: 79.8745,
    flowMld: 4.5,
    severity: "Moderate",
    issueType: "Stagnant floral/ritual dumping & bankside greywater seepage",
    issueTypeHi: "पूजन सामग्री जमाव और किनारे का ग्रे-वॉटर रिसाव",
    ngtFlagged: false,
    affectedGhatIds: ["tilwara", "lamheta"],
    bodImpact: 0.9,
    doPenalty: 0.4,
    fecalImpact: 290,
    estimatedCostCr: 1.2,
  },
  {
    id: "drain-bhedaghat",
    name: "Bhedaghat Market Drain",
    nameHi: "भेड़ाघाट मार्केट नाला",
    ward: "Bhedaghat Nagar Parishad",
    lat: 23.127,
    lng: 79.8045,
    flowMld: 3.2,
    severity: "Moderate",
    issueType: "Commercial & tourist stall greywater entering downstream gorge",
    issueTypeHi: "पर्यटन और बाजार क्षेत्र का ग्रे-वॉटर गॉर्ज में प्रवेश",
    ngtFlagged: false,
    affectedGhatIds: ["bhedaghat"],
    bodImpact: 0.8,
    doPenalty: 0.3,
    fecalImpact: 180,
    estimatedCostCr: 1.5,
  },
];

export function computeHealthScore(doVal: number, bod: number, fecal: number): number {
  const doScore = Math.min(100, Math.max(0, (doVal / 8.0) * 100));
  const bodScore = Math.min(100, Math.max(0, 100 - (bod - 1.5) * 11));
  const fecalScore = Math.min(100, Math.max(0, 100 - (fecal / 2500) * 100));
  return Math.round(doScore * 0.35 + bodScore * 0.4 + fecalScore * 0.25);
}

export function getGhatStatus(score: number): GhatStatus {
  if (score >= 70) return "Safe";
  if (score >= 52) return "Moderate";
  return "Critical";
}

export interface SimulatedGhat extends GhatStation {
  healthScore: number;
  status: GhatStatus;
  cpcbBathingCompliant: boolean;
}

export function simulateRiverHealth(
  interceptedDrainIds: string[],
  stpEfficiencyPct = 90
): {
  ghats: SimulatedGhat[];
  overallScore: number;
  mldDiverted: number;
  totalMld: number;
  compliantGhats: number;
} {
  const efficiency = Math.min(100, Math.max(50, stpEfficiencyPct)) / 100;
  const interceptedSet = new Set(interceptedDrainIds);

  let mldDiverted = 0;
  let totalMld = 0;
  for (const d of DRAIN_HOTSPOTS) {
    totalMld += d.flowMld;
    if (interceptedSet.has(d.id)) {
      mldDiverted += d.flowMld;
    }
  }

  const ghats: SimulatedGhat[] = GHAT_STATIONS.map((g) => {
    let bodReduction = 0;
    let doGain = 0;
    let fecalReduction = 0;

    for (const drain of DRAIN_HOTSPOTS) {
      if (interceptedSet.has(drain.id) && drain.affectedGhatIds.includes(g.id)) {
        bodReduction += drain.bodImpact * efficiency;
        doGain += drain.doPenalty * efficiency;
        fecalReduction += drain.fecalImpact * efficiency;
      }
    }

    const bod = Number(Math.max(1.3, g.bod - bodReduction).toFixed(1));
    const doVal = Number(Math.min(8.5, g.do + doGain).toFixed(1));
    const fecalColiform = Math.round(Math.max(40, g.fecalColiform - fecalReduction));
    const turbidity = Number(Math.max(4.0, g.turbidity - bodReduction * 2.1).toFixed(1));
    const healthScore = computeHealthScore(doVal, bod, fecalColiform);
    const status = getGhatStatus(healthScore);
    const cpcbBathingCompliant = bod <= 3.0 && doVal >= 5.0 && fecalColiform <= 500;

    return {
      ...g,
      do: doVal,
      bod,
      fecalColiform,
      turbidity,
      healthScore,
      status,
      cpcbBathingCompliant,
    };
  });

  const overallScore = Math.round(
    ghats.reduce((acc, g) => acc + g.healthScore, 0) / ghats.length
  );
  const compliantGhats = ghats.filter((g) => g.cpcbBathingCompliant).length;

  return {
    ghats,
    overallScore,
    mldDiverted: Number(mldDiverted.toFixed(1)),
    totalMld: Number(totalMld.toFixed(1)),
    compliantGhats,
  };
}
