"use client";

import { useEffect, useState } from "react";
import { Loader2, StopCircle, X, FileText, ChevronDown } from "lucide-react";
import { useAppStore } from "@/stores/app.store";

function fileExt(name: string) {
  return name.split(".").pop()?.toUpperCase() ?? "FILE";
}

const EXT_COLORS: Record<string, string> = {
  PDF: "#E53935", IFC: "#1565C0", DWG: "#F57C00", DOC: "#1A5E3F", DOCX: "#1A5E3F", RVT: "#6A1B9A",
};

export function AnalysisStatusBar() {
  const { activeAnalysis, setActiveAnalysis, projects, updateProject, analysisFiles } = useAppStore();
  const [confirming, setConfirming] = useState(false);
  const [showFiles, setShowFiles] = useState(false);

  const project = projects.find((p) => p.id === activeAnalysis?.projectId);

  useEffect(() => {
    if (activeAnalysis) setConfirming(false);
  }, [activeAnalysis?.projectId]);

  if (!activeAnalysis) return null;

  const pct = Math.round(activeAnalysis.progress ?? 0);
  const secs = 0; // real timing comes from the API stream

  const doStop = () => {
    if (activeAnalysis.projectId) {
      updateProject(activeAnalysis.projectId, {
        status: "draft",
        analysisProgress: undefined,
        analysisStage: undefined,
      });
    }
    setActiveAnalysis(null);
    setConfirming(false);
  };

  return (
    <div
      style={{
        background: confirming ? "#FEF2F2" : "white",
        borderBottom: `1px solid ${confirming ? "#FCA5A5" : "var(--border)"}`,
        borderLeft: `3px solid ${confirming ? "#B91C1C" : "var(--primary)"}`,
        transition: "background 0.2s, border-color 0.2s",
      }}
    >
    <div className="px-5 py-2 flex items-center gap-4">
      <Loader2
        size={14}
        style={{ color: confirming ? "#B91C1C" : "var(--primary)" }}
        className="animate-spin shrink-0"
      />

      <div className="flex-1 flex items-center gap-4 min-w-0">
        <span className="text-sm font-medium whitespace-nowrap">
          {confirming ? (
            <span style={{ color: "#B91C1C" }}>Stop analysis of &ldquo;{project?.name ?? "Project"}&rdquo;?</span>
          ) : (
            <>
              Analysing{" "}
              <span style={{ color: "var(--primary)" }}>
                &ldquo;{project?.name ?? "Project"}&rdquo;
              </span>
            </>
          )}
        </span>

        {!confirming && (
          <>
            <div style={{ background: "var(--border)", borderRadius: "2px", height: "6px", flex: 1, maxWidth: "200px" }}>
              <div
                style={{
                  background: "var(--primary)",
                  width: `${pct}%`,
                  borderRadius: "2px",
                  height: "6px",
                  transition: "width 0.8s ease",
                }}
              />
            </div>

            <span style={{ color: "var(--muted)" }} className="text-sm whitespace-nowrap">
              {pct}% · {secs > 0 ? `~${secs}s left` : "finishing..."}
            </span>

            <span style={{ color: "var(--muted)" }} className="text-sm truncate hidden md:block">
              {activeAnalysis.stage}
            </span>
          </>
        )}
      </div>

      {confirming ? (
        <div className="flex items-center gap-2 shrink-0">
          <span style={{ fontSize: "13px", color: "#B91C1C" }}>Progress will be lost.</span>
          <button
            onClick={doStop}
            style={{
              background: "#B91C1C",
              color: "white",
              border: "none",
              borderRadius: "4px",
              padding: "5px 14px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            <StopCircle size={13} />
            Yes, stop
          </button>
          <button
            onClick={() => setConfirming(false)}
            style={{
              background: "white",
              color: "var(--muted)",
              border: "1px solid var(--border)",
              borderRadius: "4px",
              padding: "5px 12px",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Keep running
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          style={{
            background: "#FEF2F2",
            color: "#B91C1C",
            border: "1px solid #FCA5A5",
            borderRadius: "4px",
            padding: "5px 12px",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "5px",
            flexShrink: 0,
          }}
          className="hover:bg-red-100 transition-colors"
        >
          <StopCircle size={13} />
          Stop analysis
        </button>
      )}

      {!confirming && analysisFiles.length > 0 && (
        <button
          onClick={() => setShowFiles((s) => !s)}
          style={{ color: "var(--muted)", borderRadius: "4px", flexShrink: 0, display: "flex", alignItems: "center", gap: "3px" }}
          className="p-1 hover:bg-gray-100 transition-colors"
          title="Show files"
        >
          <FileText size={13} />
          <span style={{ fontSize: "11px", fontWeight: 500 }}>{analysisFiles.length}</span>
          <ChevronDown size={12} style={{ transition: "transform 0.2s", transform: showFiles ? "rotate(180deg)" : "rotate(0deg)" }} />
        </button>
      )}

      {!confirming && (
        <button
          onClick={() => setConfirming(true)}
          style={{ color: "var(--muted)", borderRadius: "4px", flexShrink: 0 }}
          className="p-1 hover:bg-gray-100 transition-colors"
          title="Stop analysis"
        >
          <X size={14} />
        </button>
      )}
    </div>

    {showFiles && !confirming && analysisFiles.length > 0 && (
      <div style={{ borderTop: "1px solid var(--border)", padding: "8px 20px", display: "flex", flexWrap: "wrap", gap: "6px", background: "#FAFAF8" }}>
        {analysisFiles.map((name) => {
          const ext = fileExt(name);
          const color = EXT_COLORS[ext] ?? "#555";
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: "5px", background: "white", border: "1px solid var(--card-border)", borderRadius: "4px", padding: "3px 8px" }}>
              <span style={{ fontSize: "9px", fontWeight: 700, color: "white", background: color, borderRadius: "2px", padding: "1px 4px", letterSpacing: "0.4px" }}>{ext}</span>
              <span style={{ fontSize: "12px", color: "var(--muted)", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={name}>{name}</span>
            </div>
          );
        })}
      </div>
    )}
    </div>
  );
}
