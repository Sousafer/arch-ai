"use client";

import { useState } from "react";
import { Plus, Search, FileText, ArrowRight, RotateCcw, StopCircle, Trash2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useAppStore, type Project } from "@/stores/app.store";
import { CarbonScoreBadge } from "./CarbonScoreBadge";

const STATUS_CONFIG = {
  complete:  { label: "Complete",     color: "#15803D", bg: "#DCFCE7", icon: "✓" },
  analyzing: { label: "Analyzing",    color: "#B45309", bg: "#FEF3C7", icon: "⟳" },
  draft:     { label: "Draft",        color: "#6B7280", bg: "#F3F4F6", icon: "○" },
  review:    { label: "Needs Review", color: "#B91C1C", bg: "#FFE4E6", icon: "!" },
};

function StatusBadge({ status }: { status: Project["status"] }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      style={{
        background: cfg.bg,
        color: cfg.color,
        borderRadius: "4px",
        padding: "2px 8px",
        fontSize: "12px",
        fontWeight: 500,
      }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
}

function MiniSparkline() {
  // Fake mini carbon trend chart using inline SVG
  const points = [18, 15, 17, 13, 14, 12.4];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const w = 80, h = 24;
  const pts = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((v - min) / (max - min + 0.001)) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polyline
        points={pts}
        fill="none"
        stroke="#1A5E3F"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx={(5 / 5) * w}
        cy={h - ((points[5] - min) / (max - min + 0.001)) * h}
        r="3"
        fill="#1A5E3F"
      />
    </svg>
  );
}

function StopButton({ projectId }: { projectId: string }) {
  const { updateProject, setActiveAnalysis, activeAnalysis } = useAppStore();
  const [confirming, setConfirming] = useState(false);

  const handleStop = () => {
    updateProject(projectId, { status: "draft", analysisProgress: undefined, analysisStage: undefined });
    if (activeAnalysis?.projectId === projectId) setActiveAnalysis(null);
    setConfirming(false);
  };

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5">
        <span style={{ fontSize: "11px", color: "var(--muted)", whiteSpace: "nowrap" }}>Stop analysis?</span>
        <button
          onClick={handleStop}
          style={{
            border: "1px solid #FCA5A5",
            background: "#FEF2F2",
            color: "#B91C1C",
            borderRadius: "4px",
            padding: "4px 9px",
            fontSize: "11px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Yes, stop
        </button>
        <button
          onClick={() => setConfirming(false)}
          style={{
            border: "1px solid var(--border)",
            background: "white",
            color: "var(--muted)",
            borderRadius: "4px",
            padding: "4px 9px",
            fontSize: "11px",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      style={{
        border: "1px solid #FCA5A5",
        background: "#FEF2F2",
        color: "#B91C1C",
        borderRadius: "4px",
        padding: "5px 10px",
        fontSize: "12px",
        fontWeight: 500,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
      }}
      className="hover:bg-red-100 transition-colors"
    >
      <StopCircle size={12} />
      Stop
    </button>
  );
}

function DeleteButton({ projectId }: { projectId: string }) {
  const { deleteProject, activeAnalysis, setActiveAnalysis } = useAppStore();
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    if (activeAnalysis?.projectId === projectId) setActiveAnalysis(null);
    deleteProject(projectId);
  };

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5">
        <span style={{ fontSize: "11px", color: "var(--muted)", whiteSpace: "nowrap" }}>Delete?</span>
        <button
          onClick={handleDelete}
          style={{ border: "1px solid #FCA5A5", background: "#FEF2F2", color: "#B91C1C", borderRadius: "4px", padding: "3px 8px", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}
        >
          Yes
        </button>
        <button
          onClick={() => setConfirming(false)}
          style={{ border: "1px solid var(--border)", background: "white", color: "var(--muted)", borderRadius: "4px", padding: "3px 8px", fontSize: "11px", cursor: "pointer" }}
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      title="Delete project"
      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", padding: "4px", borderRadius: "4px", display: "flex", alignItems: "center" }}
      className="hover:text-red-500 hover:bg-red-50 transition-colors"
    >
      <Trash2 size={13} />
    </button>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const { setView } = useAppStore();
  const isAnalyzing = project.status === "analyzing";
  const isDraft = project.status === "draft";

  return (
    <div
      style={{
        borderTop: "1px solid var(--card-border)",
        padding: "12px 20px",
      }}
    >
      <div className="flex items-center gap-4">
        {/* Name & type */}
        <div style={{ flex: "2", minWidth: 0 }}>
          {project.status === "complete" ? (
            <Link
              href={`/projects/${project.id}`}
              style={{ textDecoration: "none", color: "inherit" }}
              className="hover:underline"
            >
              <p className="text-sm font-medium truncate">{project.name}</p>
            </Link>
          ) : (
            <p className="text-sm font-medium truncate">{project.name}</p>
          )}
          <p style={{ color: "var(--muted)", fontSize: "12px" }}>{project.type}</p>
        </div>

        {/* Status */}
        <div style={{ flex: "1" }}>
          <StatusBadge status={project.status} />
          {isDraft && project.analysisStage && (
            <p style={{ color: "#B91C1C", fontSize: "11px", marginTop: "3px", display: "flex", alignItems: "center", gap: "4px" }}>
              <AlertCircle size={10} />
              <span style={{ maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={project.analysisStage}>
                {project.analysisStage}
              </span>
            </p>
          )}
        </div>

        {/* Carbon score */}
        <div style={{ flex: "1.5" }}>
          {project.carbonScore && project.carbonRaw != null ? (
            <div className="flex items-center gap-3">
              <CarbonScoreBadge grade={project.carbonScore} raw={project.carbonRaw} />
              <MiniSparkline />
            </div>
          ) : (
            <span style={{ color: "var(--muted)", fontSize: "12px" }}>
              {isAnalyzing ? "—  running..." : "—"}
            </span>
          )}
        </div>

        {/* Updated */}
        <div style={{ flex: "0.5", textAlign: "right" }}>
          <span style={{ color: "var(--muted)", fontSize: "12px" }}>{project.updatedAt}</span>
        </div>

        {/* Delete */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", minWidth: "24px" }}>
          <DeleteButton projectId={project.id} />
        </div>

        {/* Action */}
        <div style={{ flex: "0.8", textAlign: "right" }}>
          {project.status === "complete" && (
            <Link
              href={`/projects/${project.id}/report`}
              style={{
                background: "var(--primary)",
                color: "white",
                borderRadius: "4px",
                border: "none",
                padding: "5px 12px",
                fontSize: "12px",
                fontWeight: 500,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                textDecoration: "none",
              }}
              className="hover:opacity-90 transition-opacity"
            >
              <FileText size={12} />
              Open Report
            </Link>
          )}
          {project.status === "analyzing" && (
            <div className="flex items-center gap-2">
              <button
                style={{
                  border: "1px solid var(--border)",
                  background: "white",
                  color: "var(--foreground)",
                  borderRadius: "4px",
                  padding: "5px 10px",
                  fontSize: "12px",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
                className="hover:bg-gray-50"
              >
                <RotateCcw size={12} />
                Status
              </button>
              <StopButton projectId={project.id} />
            </div>
          )}
          {project.status === "draft" && (
            <button
              onClick={() => setView("new")}
              style={{
                border: "1px solid var(--border)",
                background: "white",
                color: "var(--foreground)",
                borderRadius: "4px",
                padding: "5px 12px",
                fontSize: "12px",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
              className="hover:bg-gray-50"
            >
              Re-analyse
              <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar for analyzing */}
      {isAnalyzing && project.analysisProgress != null && (
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span style={{ color: "var(--muted)", fontSize: "11px" }}>
              {project.analysisStage ?? "Running analysis..."}
            </span>
            <span style={{ color: "var(--muted)", fontSize: "11px" }}>
              {Math.round(project.analysisProgress)}%
            </span>
          </div>
          <div
            style={{ height: "4px", background: "var(--border)", borderRadius: "2px" }}
          >
            <div
              style={{
                height: "4px",
                background: "var(--primary)",
                width: `${project.analysisProgress}%`,
                borderRadius: "2px",
                transition: "width 1s ease",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function ProjectsTable() {
  const { projects, setView } = useAppStore();

  return (
    <section className="px-8 py-6">
      {/* Table header */}
      <div className="flex items-center gap-3 mb-4">
        <h2 className="font-semibold text-base flex-1">My Projects</h2>

        {/* Search */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            border: "1px solid var(--input-border)",
            borderRadius: "4px",
            padding: "5px 10px",
            background: "white",
            width: "200px",
          }}
        >
          <Search size={13} style={{ color: "var(--muted)" }} />
          <input
            style={{ border: "none", outline: "none", fontSize: "13px", background: "transparent", flex: 1 }}
            placeholder="Search projects..."
          />
        </div>

        <button
          onClick={() => setView("new")}
          style={{
            background: "var(--primary)",
            color: "white",
            borderRadius: "4px",
            border: "none",
            padding: "7px 14px",
            fontSize: "13px",
            fontWeight: 500,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
          className="hover:opacity-90 transition-opacity"
        >
          <Plus size={13} />
          New Analysis
        </button>
      </div>

      {/* Table */}
      <div
        style={{
          border: "1px solid var(--card-border)",
          borderRadius: "4px",
          background: "white",
          overflow: "hidden",
        }}
      >
        {/* Column headers */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            padding: "8px 20px",
            background: "#FAFAF8",
            borderBottom: "1px solid var(--card-border)",
          }}
        >
          <span style={{ flex: "2", fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Name</span>
          <span style={{ flex: "1", fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Status</span>
          <span style={{ flex: "1.5", fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Carbon Score</span>
          <span style={{ flex: "0.5", textAlign: "right", fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Updated</span>
          <span style={{ flex: "0.8", textAlign: "right", fontSize: "11px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Action</span>
        </div>

        {projects.map((p) => (
          <ProjectRow key={p.id} project={p} />
        ))}

        {projects.length === 0 && (
          <div style={{ padding: "48px 20px", textAlign: "center", color: "var(--muted)" }}>
            <p className="text-sm">No projects yet. Start your first analysis.</p>
          </div>
        )}
      </div>
    </section>
  );
}
