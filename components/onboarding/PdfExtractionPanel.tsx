"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, RefreshCw, ChevronDown, Sparkles } from "lucide-react";

// Simulated extraction results — in production this calls Claude API with the PDF text
const MOCK_EXTRACTIONS: ExtractionField[] = [
  { key: "projectName",     label: "Project Name",         value: "Edifício Horizonte — Lisboa",    confidence: 97, source: "Cover page, page 1" },
  { key: "buildingType",    label: "Building Type",         value: "Office",                         confidence: 94, source: "Section 1.2 — Uso do Edifício" },
  { key: "grossFloorArea",  label: "Gross Floor Area",      value: "6 480 m²",                       confidence: 89, source: "Quadro de Áreas, page 4" },
  { key: "location",        label: "Location",              value: "Lisboa, Portugal",               confidence: 99, source: "Header, address block" },
  { key: "constructionYear",label: "Construction Year",     value: "2025",                           confidence: 85, source: "Section 3.1 — Prazo de Execução" },
  { key: "structure",       label: "Structural System",     value: "Reinforced concrete frame, C30/37 XC2", confidence: 91, source: "Memória Descritiva Estrutural, p.8" },
  { key: "envelope",        label: "Facade System",         value: "Ventilated facade — terracotta panels, U=0.28 W/m²K", confidence: 83, source: "Caderno de Encargos, p.14" },
  { key: "glazing",         label: "Glazing",               value: "Triple IGU, Ug=0.6 W/m²K, SHGC=0.32", confidence: 78, source: "Especificações técnicas, p.16" },
  { key: "hvac",            label: "HVAC System",           value: "VRF heat pump system + DOAS AHU, R32", confidence: 86, source: "Memória Descritiva AVAC, p.3" },
  { key: "lighting",        label: "Lighting",              value: "LED, DALI-2, target LPD ≤ 7.5 W/m²", confidence: 80, source: "Memória Descritiva Elétrica, p.6" },
  { key: "renewables",      label: "Renewable Systems",     value: "Rooftop PV 120 kWp + solar thermal DHW", confidence: 74, source: "Memória Descritiva Energética, p.2" },
  { key: "breeam",          label: "Target Certification",  value: "BREEAM Excellent (≥70%)",        confidence: 92, source: "Section 1.1 — Objectivos de Sustentabilidade" },
];

export interface ExtractionField {
  key: string;
  label: string;
  value: string;
  confidence: number;
  source: string;
  status?: "accepted" | "rejected" | "edited";
  editedValue?: string;
}

interface Props {
  fileName: string;
  onApply: (fields: ExtractionField[]) => void;
  onDismiss: () => void;
}

type Stage = "extracting" | "reviewing" | "done";

const STAGES = [
  "Parsing PDF structure...",
  "Extracting text layers...",
  "Reading Memoria Descritiva...",
  "Identifying building systems...",
  "Cross-referencing technical specs...",
  "Calculating confidence scores...",
];

function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 90 ? "#15803D" : value >= 75 ? "#B45309" : "#B91C1C";
  return (
    <div className="flex items-center gap-2" style={{ minWidth: "80px" }}>
      <div style={{ flex: 1, height: "4px", background: "#E5E7EB", borderRadius: "2px" }}>
        <div style={{ width: `${value}%`, height: "4px", background: color, borderRadius: "2px", transition: "width 0.4s ease" }} />
      </div>
      <span style={{ fontSize: "11px", fontWeight: 600, color, whiteSpace: "nowrap" }}>{value}%</span>
    </div>
  );
}

export function PdfExtractionPanel({ fileName, onApply, onDismiss }: Props) {
  const [stage, setStage] = useState<Stage>("extracting");
  const [stageLabel, setStageLabel] = useState(STAGES[0]);
  const [stageIndex, setStageIndex] = useState(0);
  const [fields, setFields] = useState<ExtractionField[]>([]);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [expandedSource, setExpandedSource] = useState<string | null>(null);

  // Simulate extraction progress
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      if (i < STAGES.length) {
        setStageLabel(STAGES[i]);
        setStageIndex(i);
      } else {
        clearInterval(interval);
        setFields(MOCK_EXTRACTIONS.map((f) => ({ ...f, status: "accepted" as const })));
        setStage("reviewing");
      }
    }, 600);
    return () => clearInterval(interval);
  }, []);

  const setFieldStatus = (key: string, status: ExtractionField["status"]) => {
    setFields((prev) => prev.map((f) => f.key === key ? { ...f, status } : f));
  };

  const startEdit = (field: ExtractionField) => {
    setEditingKey(field.key);
    setEditValue(field.editedValue ?? field.value);
  };

  const commitEdit = (key: string) => {
    setFields((prev) =>
      prev.map((f) =>
        f.key === key
          ? { ...f, editedValue: editValue, status: "edited" }
          : f
      )
    );
    setEditingKey(null);
  };

  const acceptedCount = fields.filter((f) => f.status === "accepted" || f.status === "edited").length;
  const rejectedCount = fields.filter((f) => f.status === "rejected").length;

  if (stage === "extracting") {
    return (
      <div
        style={{
          border: "1px solid var(--card-border)",
          borderRadius: "4px",
          background: "white",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "8px",
            background: "#E8F5EE",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 14px",
          }}
        >
          <Sparkles size={18} style={{ color: "var(--primary)" }} className="animate-pulse" />
        </div>
        <p className="font-semibold text-sm">Extracting data from PDF</p>
        <p style={{ color: "var(--muted)", fontSize: "12px", marginTop: "4px" }}>{fileName}</p>

        {/* Progress */}
        <div style={{ margin: "16px 0 8px" }}>
          <div style={{ background: "var(--border)", borderRadius: "2px", height: "4px" }}>
            <div
              style={{
                background: "var(--primary)",
                height: "4px",
                borderRadius: "2px",
                width: `${((stageIndex + 1) / STAGES.length) * 100}%`,
                transition: "width 0.6s ease",
              }}
            />
          </div>
        </div>
        <p style={{ color: "var(--muted)", fontSize: "12px" }}>{stageLabel}</p>
      </div>
    );
  }

  return (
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
          padding: "12px 16px",
          borderBottom: "1px solid var(--card-border)",
          background: "#F0FDF4",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <Sparkles size={14} style={{ color: "var(--primary)", flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: "13px", fontWeight: 600, color: "#14532D" }}>
            AI extracted {fields.length} fields from your PDF
          </p>
          <p style={{ fontSize: "11px", color: "#166534", marginTop: "1px" }}>
            Review each field — accept, edit, or reject before analysis
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", fontSize: "11px", fontWeight: 500 }}>
          <span style={{ color: "#15803D" }}>✓ {acceptedCount} accepted</span>
          {rejectedCount > 0 && <span style={{ color: "#B91C1C" }}>✗ {rejectedCount} rejected</span>}
        </div>
      </div>

      {/* Fields list */}
      <div style={{ maxHeight: "340px", overflowY: "auto" }}>
        {fields.map((field, i) => {
          const isEditing = editingKey === field.key;
          const isRejected = field.status === "rejected";
          const isEdited = field.status === "edited";

          return (
            <div
              key={field.key}
              style={{
                borderTop: i === 0 ? "none" : "1px solid var(--card-border)",
                padding: "10px 16px",
                background: isRejected ? "#FAFAFA" : "white",
                opacity: isRejected ? 0.5 : 1,
                transition: "opacity 0.2s",
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
              }}
            >
              {/* Accept / Reject toggle */}
              <button
                onClick={() => setFieldStatus(field.key, isRejected ? "accepted" : "rejected")}
                style={{
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  border: `2px solid ${isRejected ? "#D1D5DB" : "var(--primary)"}`,
                  background: isRejected ? "transparent" : "var(--primary)",
                  cursor: "pointer",
                  flexShrink: 0,
                  marginTop: "1px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {!isRejected && <CheckCircle2 size={10} color="white" />}
              </button>

              {/* Label + value */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {field.label}
                  </span>
                  {isEdited && (
                    <span style={{ fontSize: "10px", background: "#EFF6FF", color: "#1D4ED8", borderRadius: "3px", padding: "1px 5px", fontWeight: 600 }}>
                      Edited
                    </span>
                  )}
                </div>

                {isEditing ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") commitEdit(field.key); if (e.key === "Escape") setEditingKey(null); }}
                      style={{
                        flex: 1,
                        padding: "4px 8px",
                        border: "1px solid var(--primary)",
                        borderRadius: "4px",
                        fontSize: "12px",
                        outline: "none",
                      }}
                    />
                    <button
                      onClick={() => commitEdit(field.key)}
                      style={{ background: "var(--primary)", color: "white", border: "none", borderRadius: "4px", padding: "4px 10px", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingKey(null)}
                      style={{ background: "none", border: "1px solid var(--border)", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", cursor: "pointer", color: "var(--muted)" }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => !isRejected && startEdit(field)}
                    disabled={isRejected}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: isRejected ? "default" : "text",
                      textAlign: "left",
                      display: "block",
                      marginTop: "2px",
                    }}
                    title={isRejected ? "" : "Click to edit"}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: isRejected ? "var(--muted)" : "var(--foreground)",
                        textDecoration: isRejected ? "line-through" : "none",
                        borderBottom: isRejected ? "none" : "1px dashed #D1D5DB",
                      }}
                    >
                      {field.editedValue ?? field.value}
                    </span>
                  </button>
                )}

                {/* Source citation */}
                <button
                  onClick={() => setExpandedSource(expandedSource === field.key ? null : field.key)}
                  style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center", gap: "3px", marginTop: "3px" }}
                >
                  <span style={{ fontSize: "10px", color: "#9CA3AF" }}>Source: {field.source}</span>
                  <ChevronDown
                    size={9}
                    style={{
                      color: "#9CA3AF",
                      transform: expandedSource === field.key ? "rotate(180deg)" : "none",
                      transition: "transform 0.15s",
                    }}
                  />
                </button>
              </div>

              {/* Confidence */}
              <div style={{ minWidth: "100px" }}>
                <ConfidenceBar value={field.confidence} />
              </div>

              {/* Edit icon */}
              {!isRejected && !isEditing && (
                <button
                  onClick={() => startEdit(field)}
                  style={{ background: "none", border: "none", color: "#9CA3AF", cursor: "pointer", padding: "1px", borderRadius: "3px", flexShrink: 0 }}
                  className="hover:text-gray-600 hover:bg-gray-100"
                  title="Edit value"
                >
                  <RefreshCw size={12} />
                </button>
              )}

              {/* Low confidence warning */}
              {field.confidence < 75 && !isRejected && (
                <span title="Low confidence — verify manually">
                  <AlertCircle size={13} style={{ color: "var(--warning)", flexShrink: 0, marginTop: "2px" }} />
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer actions */}
      <div
        style={{
          borderTop: "1px solid var(--card-border)",
          padding: "12px 16px",
          background: "#FAFAF8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <p style={{ fontSize: "11px", color: "var(--muted)" }}>
          Accepted fields will pre-fill the form. You can still edit them before running analysis.
        </p>
        <div className="flex gap-2">
          <button
            onClick={onDismiss}
            style={{
              border: "1px solid var(--border)",
              background: "white",
              borderRadius: "4px",
              padding: "6px 14px",
              fontSize: "12px",
              cursor: "pointer",
              color: "var(--muted)",
            }}
          >
            Fill manually
          </button>
          <button
            onClick={() => onApply(fields.filter((f) => f.status !== "rejected"))}
            style={{
              background: "var(--primary)",
              color: "white",
              border: "none",
              borderRadius: "4px",
              padding: "6px 16px",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            <CheckCircle2 size={13} />
            Apply {acceptedCount} fields
          </button>
        </div>
      </div>
    </div>
  );
}
