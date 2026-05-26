"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Download,
  FileText,
  CheckSquare,
  Square,
  User,
  Building2,
  Briefcase,
  Globe,
  Upload,
  Loader2,
  Check,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Audience = "Engineers" | "Architects" | "Building Owners";
type Language = "EN" | "PT" | "ES" | "FR" | "DE";

interface SectionDef {
  id: string;
  label: string;
  defaultEnabled: boolean;
}

// ─── Section Config per Audience ─────────────────────────────────────────────

const SECTIONS_BY_AUDIENCE: Record<Audience, SectionDef[]> = {
  Engineers: [
    { id: "exec_summary", label: "Executive Summary", defaultEnabled: true },
    { id: "lca_data", label: "EN 15978 LCA Data", defaultEnabled: true },
    { id: "breeam_credits", label: "BREEAM Credits Detail", defaultEnabled: true },
    { id: "system_diagnosis", label: "System Diagnosis Technical", defaultEnabled: true },
    { id: "energy_epbd", label: "Energy Performance (EPBD)", defaultEnabled: true },
    { id: "material_quantities", label: "Material Quantities", defaultEnabled: false },
    { id: "recommendations_matrix", label: "Recommendations Matrix", defaultEnabled: false },
  ],
  Architects: [
    { id: "exec_summary", label: "Executive Summary", defaultEnabled: true },
    { id: "design_recs", label: "Design Recommendations", defaultEnabled: true },
    { id: "material_finish", label: "Material & Finish Guidance", defaultEnabled: true },
    { id: "breeam_overview", label: "BREEAM Overview", defaultEnabled: true },
    { id: "carbon_summary", label: "Carbon Summary", defaultEnabled: false },
    { id: "visual_diagrams", label: "Visual Diagrams (placeholder)", defaultEnabled: false },
  ],
  "Building Owners": [
    { id: "exec_summary", label: "Executive Summary", defaultEnabled: true },
    { id: "carbon_scorecard", label: "Carbon Score Card", defaultEnabled: true },
    { id: "energy_cost", label: "Energy Cost Impact", defaultEnabled: true },
    { id: "key_recs", label: "Key Recommendations (Top 5)", defaultEnabled: true },
    { id: "cert_roadmap", label: "Certification Roadmap", defaultEnabled: false },
  ],
};

const AUDIENCE_ICONS: Record<Audience, React.ReactNode> = {
  Engineers: <Briefcase size={14} />,
  Architects: <Building2 size={14} />,
  "Building Owners": <User size={14} />,
};

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "EN", label: "English" },
  { code: "PT", label: "Português" },
  { code: "ES", label: "Español" },
  { code: "FR", label: "Français" },
  { code: "DE", label: "Deutsch" },
];

// ─── Preview Components ───────────────────────────────────────────────────────

function ReportHeader({ clientName, audience }: { clientName: string; audience: Audience }) {
  return (
    <div
      style={{
        borderBottom: "2px solid #1A5E3F",
        paddingBottom: "16px",
        marginBottom: "20px",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div
          style={{
            width: "48px",
            height: "48px",
            background: "#1A5E3F",
            borderRadius: "4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "8px",
          }}
        >
          <span style={{ color: "white", fontSize: "14px", fontWeight: 700 }}>Arch</span>
        </div>
        <p style={{ fontSize: "10px", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          {clientName || "Client Name"}
        </p>
      </div>
      <div style={{ textAlign: "right" }}>
        <p style={{ fontSize: "10px", color: "#6B7280", marginBottom: "2px" }}>Building Sustainability Analysis</p>
        <p style={{ fontSize: "10px", color: "#6B7280", marginBottom: "2px" }}>Office Tower — Oslo</p>
        <p style={{ fontSize: "10px", color: "#6B7280", marginBottom: "2px" }}>March 2024</p>
        <span
          style={{
            background: "#D1FAE5",
            color: "#1A5E3F",
            borderRadius: "3px",
            padding: "1px 6px",
            fontSize: "9px",
            fontWeight: 600,
          }}
        >
          {audience}
        </span>
      </div>
    </div>
  );
}

function EngineersPreview({ clientName, sections }: { clientName: string; sections: string[] }) {
  const has = (id: string) => sections.includes(id);
  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <ReportHeader clientName={clientName} audience="Engineers" />

      {has("exec_summary") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            1. Executive Summary
          </h2>
          <p style={{ fontSize: "10px", color: "#374151", lineHeight: 1.6 }}>
            Building performance analysis for Office Tower — Oslo (GFA: 8 240 m²) completed against EN 15978:2011 and BREEAM International NC 2016. Whole-life carbon: <strong>41.1 kgCO₂e/m²/yr</strong>. BREEAM rating: <strong>Excellent (78.4%)</strong>. Three critical non-conformances identified requiring immediate action.
          </p>
        </div>
      )}

      {has("lca_data") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            2. EN 15978 LCA Data
          </h2>
          <table style={{ width: "100%", fontSize: "9px", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F0FDF4" }}>
                {["Module", "Phase", "kgCO₂e/m²", "% Total"].map((h) => (
                  <th key={h} style={{ padding: "4px 6px", textAlign: "left", fontWeight: 600, borderBottom: "1px solid #D1D0CC", color: "#374151" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["A1–A3", "Product", "8.9", "21.7%"],
                ["A4–A5", "Construction", "1.5", "3.6%"],
                ["B1–B7", "Use stage", "23.8", "57.9%"],
                ["C1–C4", "End of life", "1.9", "4.6%"],
                ["D", "Beyond boundary", "-2.8", "—"],
              ].map(([mod, phase, val, pct], i) => (
                <tr key={mod} style={{ background: i % 2 === 0 ? "white" : "#FAFAF8" }}>
                  <td style={{ padding: "3px 6px", fontFamily: "monospace", fontWeight: 600, color: "#1A5E3F" }}>{mod}</td>
                  <td style={{ padding: "3px 6px", color: "#6B7280" }}>{phase}</td>
                  <td style={{ padding: "3px 6px", fontWeight: 600 }}>{val}</td>
                  <td style={{ padding: "3px 6px", color: "#6B7280" }}>{pct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {has("breeam_credits") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            3. BREEAM Credits Detail
          </h2>
          <table style={{ width: "100%", fontSize: "9px", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F0FDF4" }}>
                {["Category", "Achieved", "Available", "Score %", "Status"].map((h) => (
                  <th key={h} style={{ padding: "4px 6px", textAlign: "left", fontWeight: 600, borderBottom: "1px solid #D1D0CC", color: "#374151" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Management", "8", "9", "88.9%", "Pass"],
                ["Health & Wellbeing", "9", "12", "75.0%", "Pass"],
                ["Energy", "11", "19", "57.9%", "Pass"],
                ["Water", "3", "6", "50.0%", "Action needed"],
                ["Materials", "8", "12", "66.7%", "Pass"],
              ].map(([cat, ach, avail, pct, status], i) => (
                <tr key={cat} style={{ background: i % 2 === 0 ? "white" : "#FAFAF8" }}>
                  <td style={{ padding: "3px 6px" }}>{cat}</td>
                  <td style={{ padding: "3px 6px", fontWeight: 600 }}>{ach}</td>
                  <td style={{ padding: "3px 6px", color: "#6B7280" }}>{avail}</td>
                  <td style={{ padding: "3px 6px" }}>{pct}</td>
                  <td style={{ padding: "3px 6px", color: status === "Action needed" ? "#B91C1C" : "#1A5E3F", fontWeight: 500 }}>{status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {has("system_diagnosis") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            4. System Diagnosis Technical
          </h2>
          {[
            { sys: "HVAC", score: "41/100", critical: "Chiller COP 2.8 < EN 14511 min 3.2" },
            { sys: "Envelope", score: "62/100", critical: "East façade U-value 0.38 W/m²K > target 0.25" },
            { sys: "Electrical", score: "54/100", critical: "LPD 11.2 W/m² > EPBD limit 9.0 W/m²" },
          ].map((item) => (
            <div key={item.sys} style={{ display: "flex", gap: "8px", marginBottom: "5px", padding: "5px 6px", background: "#FEF2F2", borderRadius: "3px", border: "1px solid #FECACA" }}>
              <span style={{ fontWeight: 700, color: "#B91C1C", fontSize: "9px", width: "60px", flexShrink: 0 }}>{item.sys}</span>
              <span style={{ color: "#B91C1C", fontSize: "9px", width: "50px", flexShrink: 0 }}>{item.score}</span>
              <span style={{ color: "#374151", fontSize: "9px" }}>{item.critical}</span>
            </div>
          ))}
        </div>
      )}

      {has("energy_epbd") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            5. Energy Performance (EPBD)
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" }}>
            {[
              { label: "Primary Energy", value: "82 kWh/m²/yr", note: "EPBD Class B" },
              { label: "Heating Demand", value: "38 kWh/m²/yr", note: "EN ISO 13790" },
              { label: "Cooling Demand", value: "22 kWh/m²/yr", note: "EN 15243" },
            ].map((item) => (
              <div key={item.label} style={{ padding: "6px", background: "#F0FDF4", borderRadius: "3px", border: "1px solid #BBF7D0" }}>
                <p style={{ fontSize: "8px", color: "#6B7280", marginBottom: "2px" }}>{item.label}</p>
                <p style={{ fontSize: "11px", fontWeight: 700, color: "#1A5E3F" }}>{item.value}</p>
                <p style={{ fontSize: "8px", color: "#6B7280" }}>{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {has("material_quantities") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            6. Material Quantities
          </h2>
          <table style={{ width: "100%", fontSize: "9px", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F0FDF4" }}>
                {["Material", "Qty (t)", "kgCO₂e/m²", "EPD"].map((h) => (
                  <th key={h} style={{ padding: "4px 6px", textAlign: "left", fontWeight: 600, borderBottom: "1px solid #D1D0CC" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[["Reinforced Concrete", "3 200", "4.21", "EN 15804+A2"], ["Structural Steel", "420", "2.87", "EN 15804+A2"], ["Aluminium Façade", "68", "1.94", "IBU EPD"]].map(([m, q, c, e], i) => (
                <tr key={m} style={{ background: i % 2 === 0 ? "white" : "#FAFAF8" }}>
                  <td style={{ padding: "3px 6px" }}>{m}</td>
                  <td style={{ padding: "3px 6px" }}>{q}</td>
                  <td style={{ padding: "3px 6px", fontWeight: 600 }}>{c}</td>
                  <td style={{ padding: "3px 6px", color: "#6B7280" }}>{e}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {has("recommendations_matrix") && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A5E3F", borderBottom: "1px solid #D1FAE5", paddingBottom: "4px", marginBottom: "8px" }}>
            7. Recommendations Matrix
          </h2>
          {[
            { action: "Replace chiller with heat pump COP ≥ 4.0", impact: "High", effort: "High", credits: "+3 Ene" },
            { action: "Upgrade east glazing Ug ≤ 0.7 W/m²K", impact: "High", effort: "Medium", credits: "+2 Mat" },
            { action: "Install 85 kWp PV array", impact: "Medium", effort: "Medium", credits: "+1 Ene" },
          ].map((r, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 60px 60px 50px", gap: "6px", padding: "4px 6px", background: i % 2 === 0 ? "#FAFAF8" : "white", borderRadius: "2px" }}>
              <span style={{ fontSize: "9px" }}>{r.action}</span>
              <span style={{ fontSize: "9px", color: "#B91C1C", fontWeight: 600 }}>{r.impact}</span>
              <span style={{ fontSize: "9px", color: "#B45309" }}>{r.effort}</span>
              <span style={{ fontSize: "9px", color: "#1A5E3F", fontWeight: 600 }}>{r.credits}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ArchitectsPreview({ clientName, sections }: { clientName: string; sections: string[] }) {
  const has = (id: string) => sections.includes(id);
  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <ReportHeader clientName={clientName} audience="Architects" />

      {has("exec_summary") && (
        <div
          style={{
            background: "linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)",
            border: "1px solid #BBF7D0",
            borderRadius: "6px",
            padding: "14px",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ fontSize: "13px", fontWeight: 700, color: "#1A5E3F", marginBottom: "6px" }}>Executive Summary</h2>
          <p style={{ fontSize: "10px", color: "#374151", lineHeight: 1.7 }}>
            Office Tower — Oslo achieves <strong>BREEAM Excellent (78.4%)</strong> with whole-life carbon of <strong>41.1 kgCO₂e/m²/yr</strong>. Key design opportunities identified in facade thermal performance and systems specification.
          </p>
        </div>
      )}

      {has("design_recs") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, color: "#1A5E3F", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "3px", height: "14px", background: "#1A5E3F", borderRadius: "2px" }} />
            Design Recommendations
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {[
              { title: "Facade Upgrade", desc: "Triple-pane glazing with Ug ≤ 0.7 W/m²K east elevation", tag: "Envelope" },
              { title: "Solar Shading", desc: "External horizontal fins on south façade — reduces SHGC to 0.32", tag: "Envelope" },
              { title: "Heat Pump System", desc: "R32 ASHP replacing chiller — COP ≥ 4.0, A++ rating", tag: "HVAC" },
              { title: "GGBS Concrete", desc: "40% GGBS substitution in all in-situ concrete mixes", tag: "Materials" },
            ].map((r) => (
              <div key={r.title} style={{ padding: "8px 10px", border: "1px solid #E0DFDB", borderRadius: "4px", background: "white" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                  <span style={{ fontSize: "10px", fontWeight: 600 }}>{r.title}</span>
                  <span style={{ fontSize: "8px", background: "#D1FAE5", color: "#1A5E3F", borderRadius: "2px", padding: "1px 4px", fontWeight: 500 }}>{r.tag}</span>
                </div>
                <p style={{ fontSize: "9px", color: "#6B7280", lineHeight: 1.5 }}>{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {has("material_finish") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, color: "#1A5E3F", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "3px", height: "14px", background: "#2563EB", borderRadius: "2px" }} />
            Material & Finish Guidance
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {[
              { mat: "Structural Concrete", spec: "C30/37 + 40% GGBS", carbon: "↓25% embodied", status: "Recommend" },
              { mat: "External Cladding", spec: "Natural stone or terracotta", carbon: "↓18% vs aluminium", status: "Consider" },
              { mat: "Internal Finishes", spec: "FSC-certified timber, low-VOC paints", carbon: "BREEAM Hea 02 credit", status: "Recommend" },
            ].map((m, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "80px 1fr 80px 60px", gap: "6px", padding: "5px 8px", background: i % 2 === 0 ? "#FAFAF8" : "white", borderRadius: "3px", alignItems: "center" }}>
                <span style={{ fontSize: "9px", fontWeight: 600 }}>{m.mat}</span>
                <span style={{ fontSize: "9px", color: "#6B7280" }}>{m.spec}</span>
                <span style={{ fontSize: "9px", color: "#1A5E3F" }}>{m.carbon}</span>
                <span style={{ fontSize: "9px", background: "#DBEAFE", color: "#1D4ED8", padding: "1px 4px", borderRadius: "2px", fontWeight: 500 }}>{m.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {has("breeam_overview") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, color: "#1A5E3F", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "3px", height: "14px", background: "#B45309", borderRadius: "2px" }} />
            BREEAM Overview
          </h2>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 12px",
              background: "#D1FAE5",
              borderRadius: "4px",
              border: "1px solid #6EE7B7",
            }}
          >
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <p style={{ fontSize: "22px", fontWeight: 800, color: "#1A5E3F" }}>78.4</p>
              <p style={{ fontSize: "8px", color: "#1A5E3F", fontWeight: 600 }}>EXCELLENT</p>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ height: "5px", background: "#BBF7D0", borderRadius: "3px", marginBottom: "4px" }}>
                <div style={{ height: "5px", width: "78.4%", background: "#1A5E3F", borderRadius: "3px" }} />
              </div>
              <p style={{ fontSize: "9px", color: "#1A5E3F" }}>63 of 80 credits achieved · 17 credits to Outstanding</p>
            </div>
          </div>
        </div>
      )}

      {has("carbon_summary") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, color: "#1A5E3F", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "3px", height: "14px", background: "#6B7280", borderRadius: "2px" }} />
            Carbon Summary
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" }}>
            {[
              { label: "Embodied (A1–A3)", value: "12.4 kgCO₂e/m²/yr", grade: "A+" },
              { label: "Operational", value: "28.7 kgCO₂e/m²/yr", grade: "A" },
              { label: "Whole-Life", value: "41.1 kgCO₂e/m²/yr", grade: "A" },
            ].map((c) => (
              <div key={c.label} style={{ padding: "8px", background: "#F0FDF4", borderRadius: "4px", border: "1px solid #BBF7D0", textAlign: "center" }}>
                <p style={{ fontSize: "8px", color: "#6B7280", marginBottom: "3px" }}>{c.label}</p>
                <p style={{ fontSize: "11px", fontWeight: 700, color: "#1A5E3F" }}>{c.value}</p>
                <span style={{ background: "#DCFCE7", color: "#14532D", borderRadius: "2px", padding: "1px 5px", fontSize: "9px", fontWeight: 700 }}>{c.grade}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {has("visual_diagrams") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, color: "#1A5E3F", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "3px", height: "14px", background: "#7C3AED", borderRadius: "2px" }} />
            Visual Diagrams
          </h2>
          <div
            style={{
              height: "80px",
              background: "repeating-linear-gradient(45deg, #F3F4F6, #F3F4F6 8px, #E5E7EB 8px, #E5E7EB 16px)",
              borderRadius: "4px",
              border: "1px dashed #D1D0CC",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: "10px", color: "#9CA3AF" }}>Diagram placeholder — BIM integration required</span>
          </div>
        </div>
      )}
    </div>
  );
}

function BuildingOwnersPreview({ clientName, sections }: { clientName: string; sections: string[] }) {
  const has = (id: string) => sections.includes(id);
  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <ReportHeader clientName={clientName} audience="Building Owners" />

      {has("exec_summary") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>Your Building's Sustainability Performance</h2>
          <p style={{ fontSize: "10px", color: "#374151", lineHeight: 1.7, background: "#F9FAFB", padding: "10px", borderRadius: "4px", border: "1px solid #E5E7EB" }}>
            Office Tower — Oslo has been assessed against European sustainability standards. The building performs <strong>above industry average</strong> in energy efficiency and achieves a <strong>BREEAM Excellent</strong> certification — placing it in the top 25% of comparable buildings in Norway.
          </p>
        </div>
      )}

      {has("carbon_scorecard") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, marginBottom: "10px", color: "#374151" }}>Carbon Score Card</h2>
          <div
            style={{
              background: "linear-gradient(135deg, #1A5E3F 0%, #14532D 100%)",
              borderRadius: "8px",
              padding: "16px",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <div style={{ width: "64px", height: "64px", background: "rgba(255,255,255,0.15)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 4px" }}>
                <span style={{ fontSize: "24px", fontWeight: 800, color: "white" }}>A+</span>
              </div>
              <span style={{ fontSize: "9px", color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>EU Taxonomy</span>
            </div>
            <div>
              <p style={{ fontSize: "20px", fontWeight: 800, color: "white", letterSpacing: "-0.02em" }}>41.1 kgCO₂e/m²/yr</p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.8)", marginBottom: "6px" }}>Whole-Life Carbon · 18% below EU benchmark</p>
              <div style={{ display: "flex", gap: "8px" }}>
                {[{ l: "Embodied", v: "12.4" }, { l: "Operational", v: "28.7" }].map((i) => (
                  <div key={i.l} style={{ background: "rgba(255,255,255,0.1)", padding: "4px 8px", borderRadius: "4px" }}>
                    <p style={{ fontSize: "8px", color: "rgba(255,255,255,0.6)" }}>{i.l}</p>
                    <p style={{ fontSize: "11px", fontWeight: 700, color: "white" }}>{i.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {has("energy_cost") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, marginBottom: "8px", color: "#374151" }}>Energy Cost Impact</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
            {[
              { label: "Annual Energy Cost", value: "€ 142 800", note: "Based on NO grid tariff 2024", color: "#1D4ED8" },
              { label: "vs. Code-compliant Building", value: "−€ 23 400/yr", note: "12% savings vs TEK17 baseline", color: "#1A5E3F" },
              { label: "Carbon Tax Liability", value: "€ 18 200/yr", note: "Based on EU ETS €85/tCO₂", color: "#B45309" },
              { label: "20-Year Energy Saving", value: "€ 468 000", note: "NPV at 3% discount rate", color: "#14532D" },
            ].map((item) => (
              <div key={item.label} style={{ padding: "10px", border: "1px solid #E0DFDB", borderRadius: "4px", background: "white" }}>
                <p style={{ fontSize: "9px", color: "#6B7280", marginBottom: "3px" }}>{item.label}</p>
                <p style={{ fontSize: "14px", fontWeight: 700, color: item.color }}>{item.value}</p>
                <p style={{ fontSize: "8px", color: "#9CA3AF" }}>{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {has("key_recs") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, marginBottom: "8px", color: "#374151" }}>Top 5 Recommended Actions</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {[
              { n: 1, action: "Upgrade HVAC to heat pump system", saving: "−€ 12k/yr", payback: "6 years" },
              { n: 2, action: "Improve east facade glazing performance", saving: "−€ 4.2k/yr", payback: "9 years" },
              { n: 3, action: "Install rooftop solar PV (85 kWp)", saving: "−€ 8.1k/yr", payback: "7 years" },
              { n: 4, action: "Rainwater harvesting system", saving: "−€ 1.8k/yr", payback: "11 years" },
              { n: 5, action: "LED + DALI-2 lighting controls", saving: "−€ 3.4k/yr", payback: "4 years" },
            ].map((r) => (
              <div
                key={r.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 10px",
                  background: "white",
                  border: "1px solid #E0DFDB",
                  borderRadius: "4px",
                }}
              >
                <div
                  style={{
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    background: "#1A5E3F",
                    color: "white",
                    fontSize: "9px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {r.n}
                </div>
                <span style={{ fontSize: "10px", flex: 1 }}>{r.action}</span>
                <span style={{ fontSize: "10px", fontWeight: 700, color: "#1A5E3F", whiteSpace: "nowrap" }}>{r.saving}</span>
                <span style={{ fontSize: "9px", color: "#6B7280", whiteSpace: "nowrap" }}>PB: {r.payback}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {has("cert_roadmap") && (
        <div style={{ marginBottom: "16px" }}>
          <h2 style={{ fontSize: "12px", fontWeight: 700, marginBottom: "8px", color: "#374151" }}>Certification Roadmap</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "0", overflowX: "auto" }}>
            {[
              { phase: "Now", label: "BREEAM Excellent", status: "achieved", color: "#1A5E3F" },
              { phase: "Q3 2024", label: "EPBD Class A", status: "in-progress", color: "#B45309" },
              { phase: "Q1 2025", label: "EU Taxonomy aligned", status: "planned", color: "#6B7280" },
              { phase: "Q2 2025", label: "BREEAM Outstanding", status: "planned", color: "#6B7280" },
            ].map((step, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ textAlign: "center", minWidth: "80px" }}>
                  <div
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: step.status === "achieved" ? step.color : step.status === "in-progress" ? "#FEF3C7" : "#F3F4F6",
                      border: `2px solid ${step.color}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 4px",
                    }}
                  >
                    {step.status === "achieved" && <span style={{ color: "white", fontSize: "10px" }}>✓</span>}
                    {step.status === "in-progress" && <span style={{ color: step.color, fontSize: "9px", fontWeight: 700 }}>→</span>}
                    {step.status === "planned" && <span style={{ color: step.color, fontSize: "9px" }}>○</span>}
                  </div>
                  <p style={{ fontSize: "8px", fontWeight: 600, color: step.color, marginBottom: "1px" }}>{step.phase}</p>
                  <p style={{ fontSize: "8px", color: "#374151" }}>{step.label}</p>
                </div>
                {i < 3 && (
                  <div style={{ width: "20px", height: "1px", background: "#D1D0CC", flexShrink: 0 }} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ReportPage() {
  const [audience, setAudience] = useState<Audience | null>(null);
  const [enabledSections, setEnabledSections] = useState<Set<string>>(new Set());
  const [clientName, setClientName] = useState("");
  const [language, setLanguage] = useState<Language>("EN");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  // When audience changes, reset sections to defaults
  const handleAudienceChange = (a: Audience) => {
    setAudience(a);
    setGenerated(false);
    const defs = SECTIONS_BY_AUDIENCE[a];
    setEnabledSections(new Set(defs.filter((s) => s.defaultEnabled).map((s) => s.id)));
  };

  const toggleSection = (id: string) => {
    setEnabledSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 1800);
  };

  const activeSections = Array.from(enabledSections);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--background)",
        fontFamily: "var(--font-inter, Inter, sans-serif)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "white",
          borderBottom: "1px solid var(--border)",
          padding: "14px 32px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <div className="flex items-center gap-1.5">
          <Link href="/" style={{ fontSize: "13px", color: "var(--muted)", textDecoration: "none" }} className="hover:text-gray-700">
            Dashboard
          </Link>
          <ChevronRight size={12} style={{ color: "var(--muted)" }} />
          <Link href="/projects/1" style={{ fontSize: "13px", color: "var(--muted)", textDecoration: "none" }} className="hover:text-gray-700">
            Office Tower — Oslo
          </Link>
          <ChevronRight size={12} style={{ color: "var(--muted)" }} />
          <span style={{ fontSize: "13px", fontWeight: 500 }}>Generate Report</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div
          style={{
            width: "320px",
            flexShrink: 0,
            borderRight: "1px solid var(--border)",
            background: "white",
            overflowY: "auto",
          }}
        >
          <div style={{ padding: "20px 20px 0" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 600, marginBottom: "4px" }}>Report Configuration</h2>
            <p style={{ fontSize: "12px", color: "var(--muted)" }}>Customise output for your audience</p>
          </div>

          <div style={{ padding: "16px 20px" }}>
            {/* Audience Selector */}
            <div style={{ marginBottom: "20px" }}>
              <p style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>
                Target Audience
              </p>
              <div className="flex flex-col gap-2">
                {(["Engineers", "Architects", "Building Owners"] as Audience[]).map((a) => (
                  <button
                    key={a}
                    onClick={() => handleAudienceChange(a)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "9px 12px",
                      borderRadius: "4px",
                      border: audience === a ? "1px solid var(--primary)" : "1px solid var(--card-border)",
                      background: audience === a ? "#F0FDF4" : "white",
                      cursor: "pointer",
                      textAlign: "left",
                      color: audience === a ? "var(--primary)" : "var(--foreground)",
                      fontWeight: audience === a ? 600 : 400,
                      fontSize: "13px",
                      transition: "all 0.15s",
                    }}
                  >
                    <span style={{ color: audience === a ? "var(--primary)" : "var(--muted)" }}>
                      {AUDIENCE_ICONS[a]}
                    </span>
                    {a}
                    {audience === a && <Check size={12} style={{ marginLeft: "auto" }} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Sections Checklist */}
            {audience && (
              <div style={{ marginBottom: "20px" }}>
                <p style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>
                  Report Sections
                </p>
                <div className="flex flex-col gap-1.5">
                  {SECTIONS_BY_AUDIENCE[audience].map((sec) => {
                    const checked = enabledSections.has(sec.id);
                    return (
                      <button
                        key={sec.id}
                        onClick={() => toggleSection(sec.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "6px 8px",
                          borderRadius: "3px",
                          border: "none",
                          background: checked ? "#F0FDF4" : "transparent",
                          cursor: "pointer",
                          textAlign: "left",
                          fontSize: "12px",
                          color: "var(--foreground)",
                          transition: "background 0.1s",
                        }}
                        className="hover:bg-gray-50"
                      >
                        {checked
                          ? <CheckSquare size={14} style={{ color: "var(--primary)", flexShrink: 0 }} />
                          : <Square size={14} style={{ color: "var(--muted)", flexShrink: 0 }} />
                        }
                        {sec.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Client Branding */}
            <div style={{ marginBottom: "20px" }}>
              <p style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>
                Client Branding
              </p>
              <div className="flex flex-col gap-3">
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 500, display: "block", marginBottom: "4px" }}>Client Name</label>
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Statsbygg AS"
                    style={{
                      width: "100%",
                      border: "1px solid var(--card-border)",
                      borderRadius: "4px",
                      padding: "6px 10px",
                      fontSize: "13px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 500, display: "block", marginBottom: "4px" }}>Logo</label>
                  <div
                    style={{
                      border: "1px dashed var(--card-border)",
                      borderRadius: "4px",
                      padding: "12px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      cursor: "pointer",
                      background: "#FAFAF8",
                    }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <Upload size={14} style={{ color: "var(--muted)" }} />
                    <span style={{ fontSize: "12px", color: "var(--muted)" }}>Upload logo (PNG, SVG)</span>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 500, display: "block", marginBottom: "4px" }}>Report Language</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        style={{
                          padding: "4px 8px",
                          borderRadius: "3px",
                          border: language === lang.code ? "1px solid var(--primary)" : "1px solid var(--card-border)",
                          background: language === lang.code ? "#F0FDF4" : "white",
                          fontSize: "11px",
                          fontWeight: language === lang.code ? 600 : 400,
                          color: language === lang.code ? "var(--primary)" : "var(--foreground)",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Globe size={10} />
                        {lang.code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleGenerate}
                disabled={!audience || generating}
                style={{
                  background: audience ? "var(--primary)" : "#D1D0CC",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "9px 14px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: audience ? "pointer" : "not-allowed",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  width: "100%",
                  transition: "opacity 0.15s",
                }}
                className="hover:opacity-90"
              >
                {generating ? (
                  <>
                    <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                    Generating...
                  </>
                ) : (
                  <>
                    <FileText size={13} />
                    Generate Report
                  </>
                )}
              </button>

              {generated && (
                <button
                  style={{
                    border: "1px solid var(--primary)",
                    background: "white",
                    color: "var(--primary)",
                    borderRadius: "4px",
                    padding: "9px 14px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    width: "100%",
                  }}
                  className="hover:bg-green-50 transition-colors"
                >
                  <Download size={13} />
                  Download PDF
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel — Preview */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "32px",
            display: "flex",
            justifyContent: "center",
          }}
        >
          {!audience ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--muted)",
                paddingTop: "80px",
              }}
            >
              <FileText size={48} style={{ opacity: 0.2, marginBottom: "12px" }} />
              <p style={{ fontSize: "14px", fontWeight: 500 }}>Select an audience to preview the report</p>
              <p style={{ fontSize: "12px", marginTop: "4px" }}>The report will be tailored for the selected audience</p>
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                maxWidth: "680px",
              }}
            >
              {/* Generation status */}
              {generated && (
                <div
                  style={{
                    background: "#F0FDF4",
                    border: "1px solid #BBF7D0",
                    borderRadius: "4px",
                    padding: "10px 14px",
                    marginBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <CheckSquare size={14} style={{ color: "#1A5E3F" }} />
                  <span style={{ fontSize: "12px", color: "#1A5E3F", fontWeight: 500 }}>
                    Report generated · {activeSections.length} sections · {language} · Ready to download
                  </span>
                </div>
              )}

              {/* A4 Document */}
              <div
                style={{
                  background: "white",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)",
                  borderRadius: "2px",
                  padding: "40px 44px",
                  minHeight: "860px",
                  position: "relative",
                  border: "1px solid #E0DFDB",
                }}
              >
                {/* Page corner mark */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: 0,
                    height: 0,
                    borderStyle: "solid",
                    borderWidth: "0 20px 20px 0",
                    borderColor: "transparent #E0DFDB transparent transparent",
                  }}
                />

                {audience === "Engineers" && (
                  <EngineersPreview clientName={clientName} sections={activeSections} />
                )}
                {audience === "Architects" && (
                  <ArchitectsPreview clientName={clientName} sections={activeSections} />
                )}
                {audience === "Building Owners" && (
                  <BuildingOwnersPreview clientName={clientName} sections={activeSections} />
                )}

                {activeSections.length === 0 && (
                  <div style={{ textAlign: "center", paddingTop: "80px", color: "var(--muted)" }}>
                    <p style={{ fontSize: "13px" }}>Select at least one section to preview</p>
                  </div>
                )}

                {/* Page footer */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "20px",
                    left: "44px",
                    right: "44px",
                    borderTop: "1px solid #E0DFDB",
                    paddingTop: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: "8px", color: "#9CA3AF" }}>Generated by ArchAI · arch-ai.io</span>
                  <span style={{ fontSize: "8px", color: "#9CA3AF" }}>Confidential · {new Date().toLocaleDateString("en-GB")}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
