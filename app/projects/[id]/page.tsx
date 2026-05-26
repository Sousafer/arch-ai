"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  Thermometer,
  Zap,
  Droplets,
  Sun,
  Building2,
  Layers,
  ChevronRight,
} from "lucide-react";

// ─── Mock Data ───────────────────────────────────────────────────────────────

const PROJECT = {
  id: "1",
  name: "Office Tower — Oslo",
  type: "Commercial",
  gfa: "8 240 m²",
  location: "Oslo, Norway",
  year: 2024,
  client: "Statsbygg AS",
};

const CARBON_KPIS = [
  { label: "Total Embodied Carbon", value: "12.4", unit: "kgCO₂e/m²/yr", grade: "A+", delta: "-18% vs baseline" },
  { label: "Operational Carbon", value: "28.7", unit: "kgCO₂e/m²/yr", grade: "A", delta: "-12% vs benchmark" },
  { label: "Whole-Life Carbon", value: "41.1", unit: "kgCO₂e/m²/yr", grade: "A", delta: "-15% vs EN 15978 avg" },
  { label: "Module A1–A3", value: "8.9", unit: "kgCO₂e/m²", grade: "B", delta: "+2% vs target" },
];

const BREEAM_QUICK = {
  score: 78.4,
  rating: "Excellent",
  credits: { achieved: 63, available: 80 },
};

const TOP_ISSUES = [
  { severity: "Critical", system: "HVAC", message: "Chiller COP below EN 14511 minimum — replace with heat pump system" },
  { severity: "High", system: "Envelope", message: "East facade U-value 0.38 W/m²K exceeds BREEAM Mat target of 0.25" },
  { severity: "High", system: "Electrical", message: "Lighting power density 11.2 W/m² — exceeds EPBD limit of 9 W/m²" },
  { severity: "Medium", system: "Plumbing", message: "No greywater recycling — 4 BREEAM Wat credits at risk" },
];

// EN 15978 Modules
const LCA_MODULES = [
  { id: "A1", label: "A1 Raw mat.", value: 3.2, phase: "A" },
  { id: "A2", label: "A2 Transport", value: 0.8, phase: "A" },
  { id: "A3", label: "A3 Manufacturing", value: 4.9, phase: "A" },
  { id: "A4", label: "A4 Transport", value: 0.4, phase: "A" },
  { id: "A5", label: "A5 Construction", value: 1.1, phase: "A" },
  { id: "B1", label: "B1 Use", value: 0.2, phase: "B" },
  { id: "B2", label: "B2 Maintenance", value: 1.4, phase: "B" },
  { id: "B3", label: "B3 Repair", value: 0.6, phase: "B" },
  { id: "B4", label: "B4 Replacement", value: 2.1, phase: "B" },
  { id: "B5", label: "B5 Refurb.", value: 0.8, phase: "B" },
  { id: "B6", label: "B6 Energy use", value: 18.4, phase: "B" },
  { id: "B7", label: "B7 Water use", value: 0.3, phase: "B" },
  { id: "C1", label: "C1 Deconstruct.", value: 0.5, phase: "C" },
  { id: "C2", label: "C2 Transport", value: 0.3, phase: "C" },
  { id: "C3", label: "C3 Waste process.", value: 0.7, phase: "C" },
  { id: "C4", label: "C4 Disposal", value: 0.4, phase: "C" },
  { id: "D", label: "D Beyond boundary", value: -2.8, phase: "D" },
];

const MATERIALS = [
  { name: "Reinforced Concrete", quantity: "3 200 t", embodied: "4.21", pct: 34, epd: "EN 15804+A2" },
  { name: "Structural Steel", quantity: "420 t", embodied: "2.87", pct: 23, epd: "EN 15804+A2" },
  { name: "Façade Aluminium", quantity: "68 t", embodied: "1.94", pct: 16, epd: "IBU EPD" },
  { name: "Mineral Wool Insulation", quantity: "82 t", embodied: "0.72", pct: 6, epd: "EN 15804+A2" },
  { name: "Timber (CLT)", quantity: "34 t", embodied: "-0.38", pct: 3, epd: "EPD Norway" },
  { name: "Glass", quantity: "41 t", embodied: "0.61", pct: 5, epd: "EN 15804" },
  { name: "Gypsum Board", quantity: "29 t", embodied: "0.18", pct: 1, epd: "EN 15804" },
  { name: "Other", quantity: "—", embodied: "0.94", pct: 8, epd: "—" },
];

// BREEAM Credits
const BREEAM_CATEGORIES = [
  { id: "Man", label: "Management", achieved: 8, available: 9, weight: 12 },
  { id: "Hea", label: "Health & Wellbeing", achieved: 9, available: 12, weight: 15 },
  { id: "Ene", label: "Energy", achieved: 11, available: 19, weight: 19 },
  { id: "Tra", label: "Transport", achieved: 7, available: 9, weight: 8 },
  { id: "Wat", label: "Water", achieved: 3, available: 6, weight: 6 },
  { id: "Mat", label: "Materials", achieved: 8, available: 12, weight: 12.5 },
  { id: "Wst", label: "Waste", achieved: 4, available: 5, weight: 7.5 },
  { id: "LE", label: "Land Use & Ecology", achieved: 4, available: 5, weight: 10 },
  { id: "Pol", label: "Pollution", achieved: 5, available: 6, weight: 10 },
];

// Diagnosis Systems
const DIAGNOSIS = [
  {
    system: "Envelope",
    icon: "Layers",
    score: 62,
    issues: [
      { severity: "High", metric: "U-value 0.38 W/m²K (target: 0.25)", message: "East facade thermal performance below BREEAM Mat threshold. Upgrade to triple-pane with thermal break framing.", recommendation: "Replace east glazing units with Ug ≤ 0.7 W/m²K, frame Uf ≤ 1.4 W/m²K. Estimated carbon saving: 0.8 kgCO₂e/m²/yr." },
      { severity: "Medium", metric: "SHGC 0.52 (target: ≤0.35 south-facing)", message: "Solar heat gain coefficient too high on south façade. Increases cooling load by ~18%.", recommendation: "Apply external solar shading or low-e coating. Reduces cooling energy by 12–18% per EN ISO 13790." },
      { severity: "Low", metric: "Air permeability 4.2 m³/h·m² @50Pa", message: "Air leakage slightly above Passive House benchmark of 0.6 ACH50.", recommendation: "Seal penetrations at floor-ceiling junctions. Blower door test recommended post-construction." },
    ],
  },
  {
    system: "HVAC",
    icon: "Thermometer",
    score: 41,
    issues: [
      { severity: "Critical", metric: "COP 2.8 (EN 14511 minimum: 3.2 for A++ rating)", message: "Chiller efficiency does not meet EU Ecodesign Regulation 2016/2281. BREEAM Ene credits at risk.", recommendation: "Replace with R32 heat pump system COP ≥ 4.0. Projected embodied carbon payback: 3.2 years." },
      { severity: "High", metric: "SFP 1 800 W/(m³/s) (target: ≤1 250)", message: "AHU specific fan power exceeds BREEAM Ene 06 threshold.", recommendation: "Upgrade to EC plug fans + larger ductwork. Reduces fan energy consumption by ~30%." },
      { severity: "Medium", metric: "Heat recovery efficiency 68% (target: ≥75%)", message: "ERV sensible efficiency below EN 308 reference.", recommendation: "Replace with rotary heat exchanger at 82% sensible efficiency. ROI: 4.1 years." },
    ],
  },
  {
    system: "Electrical",
    icon: "Zap",
    score: 54,
    issues: [
      { severity: "High", metric: "LPD 11.2 W/m² (EPBD limit: 9.0 W/m²)", message: "Lighting power density exceeds EPBD 2024 limit for office use.", recommendation: "Switch to LED luminaires with DALI-2 controls. Target LPD ≤ 7.5 W/m². BREEAM Ene 01 credit recoverable." },
      { severity: "Medium", metric: "PV array 0 kWp installed", message: "No on-site renewable generation. BREEAM Ene 04 (1 credit) requires ≥10% demand from renewables.", recommendation: "Install 85 kWp rooftop PV array. Covers ~14% of annual electrical demand." },
    ],
  },
  {
    system: "Plumbing",
    icon: "Droplets",
    score: 71,
    issues: [
      { severity: "Medium", metric: "No greywater / rainwater harvesting", message: "System uses 100% potable water. BREEAM Wat 01 credits require ≥30% reduction.", recommendation: "Install 8 000 L rainwater harvesting tank. Reduces potable demand by ~35%. 4 BREEAM credits recoverable." },
      { severity: "Low", metric: "WC flush volume 6 L (target: ≤4 L)", message: "Cisterns above BREEAM Wat specification.", recommendation: "Specify 4/2L dual-flush. Simple swap, low cost, 1 BREEAM credit." },
    ],
  },
  {
    system: "Lighting",
    icon: "Sun",
    score: 83,
    issues: [
      { severity: "Low", metric: "Daylight factor 2.1% (target: ≥2.0%, 80% area)", message: "Borderline daylight compliance per EN 17037.",  recommendation: "Achieved. No change needed. Monitor occupancy hours for BREEAM Hea 01 evidence pack." },
    ],
  },
  {
    system: "Structure",
    icon: "Building2",
    score: 68,
    issues: [
      { severity: "High", metric: "Concrete C30/37 no GGBS substitution", message: "Concrete mix uses 100% Portland cement. Substituting 40% GGBS reduces embodied carbon by ~25%.", recommendation: "Specify C30/37 with 40% GGBS. Achieves EN 15804+A2 EPD category A. Saves ~1.2 kgCO₂e/m² embodied." },
      { severity: "Medium", metric: "Structural steel 0% recycled content", message: "Steel specification does not meet BREEAM Mat 01 'responsible sourcing' threshold.", recommendation: "Source EAF steel with certified recycled content ≥ 60%. No cost premium, same structural spec." },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const PHASE_COLORS: Record<string, string> = {
  A: "#1A5E3F",
  B: "#2563EB",
  C: "#B45309",
  D: "#6B7280",
};

const SEVERITY_CONFIG = {
  Critical: { color: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" },
  High:     { color: "#B45309", bg: "#FFFBEB", border: "#FDE68A" },
  Medium:   { color: "#1D4ED8", bg: "#EFF6FF", border: "#BFDBFE" },
  Low:      { color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB" },
};

const BREEAM_RATING_CONFIG: Record<string, { color: string; bg: string }> = {
  Outstanding:  { color: "#14532D", bg: "#DCFCE7" },
  Excellent:    { color: "#1A5E3F", bg: "#D1FAE5" },
  "Very Good":  { color: "#1D4ED8", bg: "#DBEAFE" },
  Good:         { color: "#B45309", bg: "#FEF3C7" },
  Pass:         { color: "#6B7280", bg: "#F3F4F6" },
  Unclassified: { color: "#B91C1C", bg: "#FEF2F2" },
};

function SeverityBadge({ severity }: { severity: string }) {
  const cfg = SEVERITY_CONFIG[severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.Low;
  return (
    <span
      style={{
        background: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.border}`,
        borderRadius: "3px",
        padding: "1px 6px",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
      }}
    >
      {severity}
    </span>
  );
}

function SystemIcon({ name, size = 14 }: { name: string; size?: number }) {
  const icons: Record<string, React.ReactNode> = {
    Layers: <Layers size={size} />,
    Thermometer: <Thermometer size={size} />,
    Zap: <Zap size={size} />,
    Droplets: <Droplets size={size} />,
    Sun: <Sun size={size} />,
    Building2: <Building2 size={size} />,
  };
  return <>{icons[name] ?? <Building2 size={size} />}</>;
}

function ScoreRing({ score }: { score: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 70 ? "#1A5E3F" : score >= 50 ? "#B45309" : "#B91C1C";
  return (
    <svg width="44" height="44" style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r={r} fill="none" stroke="#E5E7EB" strokeWidth="3" />
      <circle
        cx="22" cy="22" r={r} fill="none"
        stroke={color} strokeWidth="3"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 22 22)"
      />
      <text x="22" y="27" textAnchor="middle" fontSize="10" fontWeight="600" fill={color}>{score}</text>
    </svg>
  );
}

// ─── Tab Components ───────────────────────────────────────────────────────────

function OverviewTab() {
  return (
    <div style={{ padding: "24px" }}>
      {/* Carbon KPI Cards */}
      <div style={{ marginBottom: "24px" }}>
        <h3 style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginBottom: "12px" }}>
          Carbon Performance
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {CARBON_KPIS.map((kpi) => {
            const gradeColors: Record<string, { text: string; bg: string }> = {
              "A+": { text: "#14532D", bg: "#DCFCE7" },
              A:   { text: "#1A5E3F", bg: "#D1FAE5" },
              B:   { text: "#1D4ED8", bg: "#DBEAFE" },
              C:   { text: "#B45309", bg: "#FEF3C7" },
              D:   { text: "#B91C1C", bg: "#FEF2F2" },
            };
            const gc = gradeColors[kpi.grade] ?? gradeColors.B;
            return (
              <div
                key={kpi.label}
                style={{
                  border: "1px solid var(--card-border)",
                  borderRadius: "4px",
                  background: "white",
                  padding: "16px",
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <p style={{ fontSize: "12px", color: "var(--muted)", lineHeight: 1.3 }}>{kpi.label}</p>
                  <span
                    style={{
                      background: gc.bg,
                      color: gc.text,
                      borderRadius: "3px",
                      padding: "1px 6px",
                      fontSize: "11px",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {kpi.grade}
                  </span>
                </div>
                <p style={{ fontSize: "24px", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: "4px" }}>
                  {kpi.value}
                </p>
                <p style={{ fontSize: "11px", color: "var(--muted)" }}>{kpi.unit}</p>
                <p style={{ fontSize: "11px", color: "#1A5E3F", marginTop: "6px", fontWeight: 500 }}>{kpi.delta}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* BREEAM Quick Score */}
        <div
          style={{
            border: "1px solid var(--card-border)",
            borderRadius: "4px",
            background: "white",
            padding: "16px",
            gridColumn: "1",
          }}
        >
          <h3 style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginBottom: "14px" }}>
            BREEAM Rating
          </h3>
          <div className="flex items-center gap-4">
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: BREEAM_RATING_CONFIG["Excellent"].bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 8px",
                }}
              >
                <span style={{ fontSize: "22px", fontWeight: 700, color: BREEAM_RATING_CONFIG["Excellent"].color }}>
                  {BREEAM_QUICK.score}
                </span>
              </div>
              <span
                style={{
                  background: BREEAM_RATING_CONFIG["Excellent"].bg,
                  color: BREEAM_RATING_CONFIG["Excellent"].color,
                  borderRadius: "3px",
                  padding: "2px 8px",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                {BREEAM_QUICK.rating}
              </span>
            </div>
            <div style={{ flex: 1 }}>
              <div className="flex justify-between mb-1">
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>Credits achieved</span>
                <span style={{ fontSize: "12px", fontWeight: 600 }}>{BREEAM_QUICK.credits.achieved}/{BREEAM_QUICK.credits.available}</span>
              </div>
              <div style={{ height: "6px", background: "var(--border)", borderRadius: "3px" }}>
                <div
                  style={{
                    height: "6px",
                    background: "var(--primary)",
                    width: `${(BREEAM_QUICK.credits.achieved / BREEAM_QUICK.credits.available) * 100}%`,
                    borderRadius: "3px",
                  }}
                />
              </div>
              <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "8px" }}>
                17 credits gap to Outstanding
              </p>
            </div>
          </div>
        </div>

        {/* Top Issues */}
        <div
          style={{
            border: "1px solid var(--card-border)",
            borderRadius: "4px",
            background: "white",
            padding: "16px",
            gridColumn: "2 / 4",
          }}
        >
          <h3 style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginBottom: "12px" }}>
            Priority Issues
          </h3>
          <div className="flex flex-col gap-2">
            {TOP_ISSUES.map((issue, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "8px 10px",
                  background: "var(--background)",
                  borderRadius: "3px",
                  border: "1px solid var(--card-border)",
                }}
              >
                <SeverityBadge severity={issue.severity} />
                <span
                  style={{
                    fontSize: "11px",
                    color: "var(--muted)",
                    background: "#F3F4F6",
                    borderRadius: "3px",
                    padding: "1px 6px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {issue.system}
                </span>
                <p style={{ fontSize: "12px", color: "var(--foreground)", flex: 1 }}>{issue.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LCATab() {
  const maxVal = Math.max(...LCA_MODULES.map((m) => Math.abs(m.value)));

  return (
    <div style={{ padding: "24px" }}>
      <div className="grid grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div>
          <h3 style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginBottom: "16px" }}>
            EN 15978 Module Breakdown (kgCO₂e/m²)
          </h3>
          <div
            style={{
              border: "1px solid var(--card-border)",
              borderRadius: "4px",
              background: "white",
              padding: "16px 20px",
            }}
          >
            {/* Phase legend */}
            <div className="flex gap-4 mb-4">
              {(["A", "B", "C", "D"] as const).map((phase) => (
                <div key={phase} className="flex items-center gap-1.5">
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: PHASE_COLORS[phase] }} />
                  <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                    {phase === "A" ? "A: Product & Construction" : phase === "B" ? "B: Use" : phase === "C" ? "C: End of Life" : "D: Beyond boundary"}
                  </span>
                </div>
              ))}
            </div>

            {/* Bars */}
            <div className="flex flex-col gap-1.5">
              {LCA_MODULES.map((mod) => {
                const isNeg = mod.value < 0;
                const barWidth = (Math.abs(mod.value) / maxVal) * 100;
                return (
                  <div key={mod.id} className="flex items-center gap-2">
                    <span style={{ fontSize: "11px", color: "var(--muted)", width: "110px", flexShrink: 0, textAlign: "right" }}>
                      {mod.label}
                    </span>
                    <div style={{ flex: 1, position: "relative", height: "18px" }}>
                      {isNeg ? (
                        <div
                          style={{
                            position: "absolute",
                            right: "50%",
                            height: "100%",
                            width: `${barWidth / 2}%`,
                            background: PHASE_COLORS[mod.phase],
                            opacity: 0.7,
                            borderRadius: "2px 0 0 2px",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            position: "absolute",
                            left: 0,
                            height: "100%",
                            width: `${barWidth}%`,
                            background: PHASE_COLORS[mod.phase],
                            borderRadius: "0 2px 2px 0",
                          }}
                        />
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: isNeg ? "#6B7280" : "var(--foreground)",
                        width: "40px",
                        textAlign: "right",
                        flexShrink: 0,
                      }}
                    >
                      {isNeg ? "" : ""}{mod.value}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div
              style={{
                borderTop: "1px solid var(--card-border)",
                marginTop: "12px",
                paddingTop: "10px",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: 600 }}>Total (excl. D)</span>
              <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--primary)" }}>
                {LCA_MODULES.filter((m) => m.phase !== "D").reduce((s, m) => s + m.value, 0).toFixed(1)} kgCO₂e/m²
              </span>
            </div>
          </div>
        </div>

        {/* Material Breakdown Table */}
        <div>
          <h3 style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginBottom: "16px" }}>
            Material Breakdown (A1–A3)
          </h3>
          <div
            style={{
              border: "1px solid var(--card-border)",
              borderRadius: "4px",
              background: "white",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 80px 80px 60px 80px",
                padding: "8px 14px",
                background: "#FAFAF8",
                borderBottom: "1px solid var(--card-border)",
              }}
            >
              {["Material", "Quantity", "kgCO₂e/m²", "%", "EPD Ref"].map((h) => (
                <span key={h} style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</span>
              ))}
            </div>
            {MATERIALS.map((mat, i) => (
              <div
                key={mat.name}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 80px 80px 60px 80px",
                  padding: "9px 14px",
                  borderTop: i === 0 ? "none" : "1px solid var(--card-border)",
                  background: i % 2 === 0 ? "white" : "#FAFAF8",
                }}
              >
                <span style={{ fontSize: "12px", fontWeight: 500 }}>{mat.name}</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>{mat.quantity}</span>
                <span style={{ fontSize: "12px", fontWeight: 600, color: Number(mat.embodied) < 0 ? "#1A5E3F" : "var(--foreground)" }}>
                  {mat.embodied}
                </span>
                <div className="flex items-center gap-1.5">
                  <div style={{ width: `${mat.pct * 0.7}px`, height: "4px", background: "var(--primary)", borderRadius: "2px", opacity: 0.7 }} />
                  <span style={{ fontSize: "11px", color: "var(--muted)" }}>{mat.pct}%</span>
                </div>
                <span style={{ fontSize: "11px", color: "var(--muted)" }}>{mat.epd}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BREEAMTab() {
  const totalAchieved = BREEAM_CATEGORIES.reduce((s, c) => s + c.achieved, 0);
  const totalAvailable = BREEAM_CATEGORIES.reduce((s, c) => s + c.available, 0);
  const overallPct = ((totalAchieved / totalAvailable) * 100).toFixed(1);
  const rating = parseFloat(overallPct) >= 85 ? "Outstanding" : parseFloat(overallPct) >= 70 ? "Excellent" : parseFloat(overallPct) >= 55 ? "Very Good" : parseFloat(overallPct) >= 45 ? "Good" : "Pass";
  const ratingCfg = BREEAM_RATING_CONFIG[rating];

  return (
    <div style={{ padding: "24px" }}>
      {/* Overall Rating Banner */}
      <div
        style={{
          background: ratingCfg.bg,
          border: `1px solid ${ratingCfg.color}30`,
          borderRadius: "4px",
          padding: "14px 18px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <p style={{ fontSize: "12px", color: ratingCfg.color, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Overall BREEAM Rating
          </p>
          <p style={{ fontSize: "28px", fontWeight: 700, color: ratingCfg.color, letterSpacing: "-0.02em" }}>
            {rating}
          </p>
          <p style={{ fontSize: "13px", color: ratingCfg.color, opacity: 0.8 }}>
            {totalAchieved} / {totalAvailable} credits · {overallPct}% weighted score
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: "12px", color: ratingCfg.color, opacity: 0.7 }}>BREEAM International NC 2016</p>
          <p style={{ fontSize: "12px", color: ratingCfg.color, opacity: 0.7 }}>Assessed: March 2024</p>
          <p style={{ fontSize: "12px", color: ratingCfg.color, opacity: 0.7 }}>Assessor: BRE Norway</p>
        </div>
      </div>

      {/* Credits Table */}
      <div
        style={{
          border: "1px solid var(--card-border)",
          borderRadius: "4px",
          background: "white",
          overflow: "hidden",
        }}
      >
        {/* Table Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "60px 1fr 80px 80px 80px 1fr 60px",
            padding: "8px 16px",
            background: "#FAFAF8",
            borderBottom: "1px solid var(--card-border)",
          }}
        >
          {["Code", "Category", "Achieved", "Available", "Weight", "Progress", "Gap"].map((h) => (
            <span key={h} style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</span>
          ))}
        </div>

        {BREEAM_CATEGORIES.map((cat, i) => {
          const pct = (cat.achieved / cat.available) * 100;
          const gap = cat.available - cat.achieved;
          const barColor = pct >= 90 ? "#1A5E3F" : pct >= 60 ? "#2563EB" : pct >= 40 ? "#B45309" : "#B91C1C";
          return (
            <div
              key={cat.id}
              style={{
                display: "grid",
                gridTemplateColumns: "60px 1fr 80px 80px 80px 1fr 60px",
                padding: "10px 16px",
                borderTop: i === 0 ? "none" : "1px solid var(--card-border)",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "var(--primary)",
                  fontFamily: "monospace",
                }}
              >
                {cat.id}
              </span>
              <span style={{ fontSize: "13px", fontWeight: 500 }}>{cat.label}</span>
              <span style={{ fontSize: "13px", fontWeight: 700 }}>{cat.achieved}</span>
              <span style={{ fontSize: "13px", color: "var(--muted)" }}>{cat.available}</span>
              <span style={{ fontSize: "12px", color: "var(--muted)" }}>{cat.weight}%</span>
              <div className="flex items-center gap-2">
                <div style={{ flex: 1, height: "6px", background: "var(--border)", borderRadius: "3px" }}>
                  <div
                    style={{
                      height: "6px",
                      background: barColor,
                      width: `${pct}%`,
                      borderRadius: "3px",
                    }}
                  />
                </div>
                <span style={{ fontSize: "11px", color: "var(--muted)", width: "32px", textAlign: "right" }}>
                  {pct.toFixed(0)}%
                </span>
              </div>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: gap === 0 ? "#1A5E3F" : gap <= 1 ? "#B45309" : "#B91C1C",
                  textAlign: "center",
                }}
              >
                {gap === 0 ? "✓" : `-${gap}`}
              </span>
            </div>
          );
        })}

        {/* Totals row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "60px 1fr 80px 80px 80px 1fr 60px",
            padding: "10px 16px",
            borderTop: "2px solid var(--card-border)",
            background: "#FAFAF8",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>—</span>
          <span style={{ fontSize: "13px", fontWeight: 700 }}>Total</span>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--primary)" }}>{totalAchieved}</span>
          <span style={{ fontSize: "13px", fontWeight: 600 }}>{totalAvailable}</span>
          <span style={{ fontSize: "12px", color: "var(--muted)" }}>100%</span>
          <div className="flex items-center gap-2">
            <div style={{ flex: 1, height: "6px", background: "var(--border)", borderRadius: "3px" }}>
              <div
                style={{
                  height: "6px",
                  background: ratingCfg.color,
                  width: `${overallPct}%`,
                  borderRadius: "3px",
                }}
              />
            </div>
            <span style={{ fontSize: "11px", fontWeight: 600, width: "32px", textAlign: "right" }}>{overallPct}%</span>
          </div>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#B91C1C", textAlign: "center" }}>
            -{totalAvailable - totalAchieved}
          </span>
        </div>
      </div>

      {/* Credit thresholds guide */}
      <div className="flex gap-3 mt-4">
        {[
          { label: "Pass", min: "≥30%", color: "#6B7280" },
          { label: "Good", min: "≥45%", color: "#B45309" },
          { label: "Very Good", min: "≥55%", color: "#1D4ED8" },
          { label: "Excellent", min: "≥70%", color: "#1A5E3F" },
          { label: "Outstanding", min: "≥85%", color: "#14532D" },
        ].map((t) => (
          <div key={t.label} className="flex items-center gap-1.5">
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.color }} />
            <span style={{ fontSize: "11px", color: "var(--muted)" }}>{t.label} {t.min}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DiagnosisTab() {
  const [expanded, setExpanded] = useState<string | null>(null);
  // Set of dismissed issue keys: "SystemName-index"
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  // Set of stopped system names (all issues hidden)
  const [stopped, setStopped] = useState<Set<string>>(new Set());

  const dismissIssue = (key: string) => {
    setDismissed((prev) => new Set([...prev, key]));
    if (expanded === key) setExpanded(null);
  };

  const restoreIssue = (key: string) => {
    setDismissed((prev) => { const n = new Set(prev); n.delete(key); return n; });
  };

  const stopSystem = (systemName: string) => {
    setStopped((prev) => new Set([...prev, systemName]));
    setExpanded(null);
  };

  const restoreSystem = (systemName: string) => {
    setStopped((prev) => { const n = new Set(prev); n.delete(systemName); return n; });
  };

  return (
    <div style={{ padding: "24px" }}>
      <div className="grid grid-cols-2 gap-4">
        {DIAGNOSIS.map((sys) => {
          const isStopped = stopped.has(sys.system);
          const visibleIssues = sys.issues.filter((_, i) => !dismissed.has(`${sys.system}-${i}`));
          const dismissedCount = sys.issues.length - visibleIssues.length;

          return (
            <div
              key={sys.system}
              style={{
                border: `1px solid ${isStopped ? "var(--border)" : "var(--card-border)"}`,
                borderRadius: "4px",
                background: isStopped ? "#FAFAF8" : "white",
                overflow: "hidden",
                opacity: isStopped ? 0.7 : 1,
                transition: "opacity 0.2s",
              }}
            >
              {/* System Header */}
              <div
                style={{
                  padding: "12px 14px",
                  borderBottom: "1px solid var(--card-border)",
                  background: isStopped ? "#F3F4F6" : "#FAFAF8",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "4px",
                    background: isStopped ? "#9CA3AF" : "var(--primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    flexShrink: 0,
                    transition: "background 0.2s",
                  }}
                >
                  <SystemIcon name={sys.icon} size={14} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "13px", fontWeight: 600 }}>{sys.system}</p>
                  <p style={{ fontSize: "11px", color: "var(--muted)" }}>
                    {isStopped
                      ? "Diagnosis stopped"
                      : `${visibleIssues.length} issue${visibleIssues.length !== 1 ? "s" : ""} identified${dismissedCount > 0 ? ` · ${dismissedCount} dismissed` : ""}`}
                  </p>
                </div>
                {!isStopped && <ScoreRing score={sys.score} />}

                {/* Stop / Restore system button */}
                {isStopped ? (
                  <button
                    onClick={() => restoreSystem(sys.system)}
                    title="Restore diagnosis for this system"
                    style={{
                      border: "1px solid var(--border)",
                      background: "white",
                      color: "var(--muted)",
                      borderRadius: "4px",
                      padding: "4px 9px",
                      fontSize: "11px",
                      fontWeight: 500,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <XCircle size={11} />
                    Restore
                  </button>
                ) : (
                  <button
                    onClick={() => stopSystem(sys.system)}
                    title="Stop diagnosis for this system"
                    style={{
                      border: "1px solid #FCA5A5",
                      background: "#FEF2F2",
                      color: "#B91C1C",
                      borderRadius: "4px",
                      padding: "4px 9px",
                      fontSize: "11px",
                      fontWeight: 500,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                    className="hover:bg-red-100 transition-colors"
                  >
                    <XCircle size={11} />
                    Stop
                  </button>
                )}
              </div>

              {/* Issues */}
              {isStopped ? (
                <div style={{ padding: "16px 14px", textAlign: "center", color: "var(--muted)", fontSize: "12px" }}>
                  Diagnosis stopped for this system.{" "}
                  <button
                    onClick={() => restoreSystem(sys.system)}
                    style={{ color: "var(--primary)", background: "none", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 500 }}
                  >
                    Restore
                  </button>
                </div>
              ) : (
                <div>
                  {visibleIssues.length === 0 && (
                    <div style={{ padding: "16px 14px", textAlign: "center", color: "var(--muted)", fontSize: "12px" }}>
                      All issues dismissed.{" "}
                      <button
                        onClick={() => {
                          const keysToRestore = sys.issues.map((_, i) => `${sys.system}-${i}`);
                          setDismissed((prev) => { const n = new Set(prev); keysToRestore.forEach((k) => n.delete(k)); return n; });
                        }}
                        style={{ color: "var(--primary)", background: "none", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 500 }}
                      >
                        Restore all
                      </button>
                    </div>
                  )}
                  {sys.issues.map((issue, i) => {
                    const key = `${sys.system}-${i}`;
                    if (dismissed.has(key)) return null;
                    const isExpanded = expanded === key;

                    return (
                      <div
                        key={i}
                        style={{ borderTop: i === 0 ? "none" : "1px solid var(--card-border)" }}
                      >
                        <div
                          style={{
                            padding: "10px 14px",
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "8px",
                          }}
                        >
                          {/* Expand toggle */}
                          <button
                            onClick={() => setExpanded(isExpanded ? null : key)}
                            style={{
                              flex: 1,
                              background: "transparent",
                              border: "none",
                              cursor: "pointer",
                              textAlign: "left",
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "8px",
                              padding: 0,
                            }}
                            className="hover:opacity-80 transition-opacity"
                          >
                            <SeverityBadge severity={issue.severity} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--foreground)" }}>{issue.message}</p>
                              <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "2px" }}>{issue.metric}</p>
                            </div>
                            <ChevronRight
                              size={12}
                              style={{
                                color: "var(--muted)",
                                flexShrink: 0,
                                transform: isExpanded ? "rotate(90deg)" : "none",
                                transition: "transform 0.15s",
                                marginTop: "2px",
                              }}
                            />
                          </button>

                          {/* Dismiss issue button */}
                          <button
                            onClick={() => dismissIssue(key)}
                            title="Dismiss this issue"
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "#9CA3AF",
                              padding: "2px",
                              borderRadius: "3px",
                              flexShrink: 0,
                              marginTop: "1px",
                            }}
                            className="hover:bg-gray-100 hover:text-red-500 transition-colors"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>

                        {/* Expanded Recommendation */}
                        {isExpanded && (
                          <div
                            style={{
                              padding: "10px 14px 12px",
                              background: "#F0FDF4",
                              borderTop: "1px solid #BBF7D0",
                            }}
                          >
                            <div className="flex items-start gap-2">
                              <CheckCircle2 size={13} style={{ color: "#1A5E3F", flexShrink: 0, marginTop: "1px" }} />
                              <div style={{ flex: 1 }}>
                                <p style={{ fontSize: "11px", fontWeight: 600, color: "#1A5E3F", marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                  AI Recommendation
                                </p>
                                <p style={{ fontSize: "12px", color: "#14532D", lineHeight: 1.5 }}>{issue.recommendation}</p>
                              </div>
                              <button
                                onClick={() => dismissIssue(key)}
                                title="Dismiss this issue"
                                style={{
                                  background: "none",
                                  border: "1px solid #FCA5A5",
                                  color: "#B91C1C",
                                  borderRadius: "4px",
                                  padding: "3px 8px",
                                  fontSize: "11px",
                                  fontWeight: 500,
                                  cursor: "pointer",
                                  flexShrink: 0,
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "3px",
                                }}
                              >
                                <XCircle size={11} />
                                Dismiss
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Dismissed issues restore strip */}
                  {dismissedCount > 0 && (
                    <div
                      style={{
                        borderTop: "1px solid var(--card-border)",
                        padding: "6px 14px",
                        background: "#FAFAF8",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                        {dismissedCount} issue{dismissedCount !== 1 ? "s" : ""} dismissed
                      </span>
                      <button
                        onClick={() => {
                          const keysToRestore = sys.issues.map((_, i) => `${sys.system}-${i}`);
                          setDismissed((prev) => { const n = new Set(prev); keysToRestore.forEach((k) => n.delete(k)); return n; });
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--primary)",
                          fontSize: "11px",
                          fontWeight: 500,
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        Restore all
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "lca", label: "LCA" },
  { id: "breeam", label: "BREEAM" },
  { id: "diagnosis", label: "Diagnosis" },
] as const;

type TabId = typeof TABS[number]["id"];

export default function ProjectPage() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)", fontFamily: "var(--font-inter, Inter, sans-serif)" }}>
      {/* Page Header */}
      <div
        style={{
          background: "white",
          borderBottom: "1px solid var(--border)",
          padding: "0 32px",
        }}
      >
        <div style={{ paddingTop: "16px", paddingBottom: "12px" }}>
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 mb-3">
            <Link
              href="/"
              style={{ fontSize: "13px", color: "var(--muted)", textDecoration: "none" }}
              className="hover:text-gray-700 transition-colors"
            >
              Dashboard
            </Link>
            <ChevronRight size={12} style={{ color: "var(--muted)" }} />
            <span style={{ fontSize: "13px", color: "var(--foreground)" }}>Projects</span>
            <ChevronRight size={12} style={{ color: "var(--muted)" }} />
            <span style={{ fontSize: "13px", color: "var(--foreground)", fontWeight: 500 }}>{PROJECT.name}</span>
          </div>

          {/* Title Row */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 style={{ fontSize: "20px", fontWeight: 600, letterSpacing: "-0.01em" }}>{PROJECT.name}</h1>
                <span
                  style={{
                    background: "#DCFCE7",
                    color: "#14532D",
                    borderRadius: "3px",
                    padding: "1px 8px",
                    fontSize: "11px",
                    fontWeight: 600,
                  }}
                >
                  Complete
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>{PROJECT.type}</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>·</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>{PROJECT.gfa}</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>·</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>{PROJECT.location}</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>·</span>
                <span style={{ fontSize: "12px", color: "var(--muted)" }}>Client: {PROJECT.client}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/projects/${PROJECT.id}/report`}
                style={{
                  background: "var(--primary)",
                  color: "white",
                  borderRadius: "4px",
                  padding: "7px 14px",
                  fontSize: "13px",
                  fontWeight: 500,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                className="hover:opacity-90 transition-opacity"
              >
                <FileText size={13} />
                Generate Report
              </Link>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "10px 18px",
                fontSize: "13px",
                fontWeight: activeTab === tab.id ? 600 : 400,
                color: activeTab === tab.id ? "var(--primary)" : "var(--muted)",
                background: "transparent",
                border: "none",
                borderBottom: activeTab === tab.id ? "2px solid var(--primary)" : "2px solid transparent",
                cursor: "pointer",
                transition: "color 0.15s",
              }}
              className="hover:text-gray-700"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && <OverviewTab />}
      {activeTab === "lca" && <LCATab />}
      {activeTab === "breeam" && <BREEAMTab />}
      {activeTab === "diagnosis" && <DiagnosisTab />}
    </div>
  );
}
