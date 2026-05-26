"use client";

import { useState } from "react";
import { Clock, ChevronRight } from "lucide-react";
import { useAppStore } from "@/stores/app.store";
import { FileDropzone } from "./FileDropzone";
import { getAllStoredFiles, clearStoredFiles } from "@/lib/file-store";

const OBJECTIVES = [
  { id: "envelope",   label: "Envelope & Facade" },
  { id: "hvac",       label: "HVAC & MEP" },
  { id: "structure",  label: "Structure" },
  { id: "electrical", label: "Electrical" },
  { id: "plumbing",   label: "Plumbing" },
  { id: "lighting",   label: "Lighting" },
  { id: "lca",        label: "LCA (EN 15978)" },
  { id: "breeam",     label: "BREEAM" },
];

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{
        border: `1px solid ${color}22`,
        background: `${color}11`,
        color,
        borderRadius: "4px",
        padding: "2px 7px",
        fontSize: "11px",
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

export function UploadPanel() {
  const { uploadedFiles, addProject, setActiveAnalysis, setAnalysisFiles, updateProject, setView } = useAppStore();
  const [objectives, setObjectives] = useState<string[]>(["lca", "breeam", "envelope"]);

  const hasFiles = uploadedFiles.some((f) => f.status === "done");

  const toggleObjective = (id: string) => {
    setObjectives((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const handleRunAnalysis = async () => {
    if (!hasFiles) return;

    const firstFile = uploadedFiles.find((f) => f.status === "done");
    const projectName = firstFile
      ? firstFile.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")
      : "New Project";

    const id = Math.random().toString(36).slice(2);
    addProject({
      id,
      name: projectName,
      type: "",
      status: "analyzing",
      carbonScore: null,
      carbonRaw: null,
      updatedAt: "just now",
      analysisProgress: 5,
      analysisStage: "Uploading files...",
    });
    setActiveAnalysis({ projectId: id, stage: "Uploading files...", progress: 5 });
    setView("dashboard");

    const formData = new FormData();
    const files = getAllStoredFiles();
    setAnalysisFiles(files.map((f) => f.name));
    files.forEach((file) => formData.append("files", file));
    formData.append("metadata", JSON.stringify({
      projectName,
      objectives: objectives.map((id) => OBJECTIVES.find((o) => o.id === id)?.label ?? id),
    }));
    clearStoredFiles();

    try {
      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      if (!res.body) throw new Error("No response stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        let event = "";
        for (const line of lines) {
          if (line.startsWith("event: ")) {
            event = line.slice(7).trim();
          } else if (line.startsWith("data: ")) {
            try {
              const payload = JSON.parse(line.slice(6));

              if (event === "stage") {
                setActiveAnalysis({ projectId: id, stage: payload.stage, progress: payload.progress ?? 50 });
                updateProject(id, { analysisStage: payload.stage, analysisProgress: payload.progress ?? 50 });
              } else if (event === "result") {
                if (typeof window !== "undefined" && payload.data) {
                  (window as Record<string, unknown>)[`analysis_${id}`] = payload.data;
                }
                updateProject(id, {
                  status: "complete",
                  carbonScore: payload.data?.carbonKpis?.[0]?.grade ?? "B",
                  carbonRaw: parseFloat(payload.data?.carbonKpis?.[0]?.value ?? "20"),
                  analysisProgress: undefined,
                  analysisStage: undefined,
                });
                setActiveAnalysis(null);
              } else if (event === "error") {
                updateProject(id, { status: "draft", analysisProgress: undefined, analysisStage: payload.message });
                setActiveAnalysis(null);
              } else if (event === "warning") {
                console.warn("Analysis warning:", payload.message);
              }
            } catch { /* malformed JSON line, skip */ }
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Analysis failed. Check your connection.";
      updateProject(id, { status: "draft", analysisProgress: undefined, analysisStage: message });
      setActiveAnalysis(null);
    }
  };

  return (
    <section className="px-8 pb-8">
      <div
        style={{
          border: "1px solid var(--card-border)",
          borderRadius: "4px",
          background: "white",
          overflow: "hidden",
          maxWidth: "640px",
        }}
      >
        {/* Header */}
        <div
          style={{ borderBottom: "1px solid var(--card-border)", padding: "16px 20px" }}
          className="flex items-center gap-2"
        >
          <span className="font-semibold text-sm">New Analysis</span>
          <ChevronRight size={14} style={{ color: "var(--muted)" }} />
          <span style={{ color: "var(--muted)" }} className="text-sm">Upload your building plans</span>
        </div>

        {/* Dropzone */}
        <div style={{ padding: "20px", borderBottom: "1px solid var(--card-border)" }}>
          <FileDropzone />
        </div>

        {/* Objectives */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--card-border)" }}>
          <p className="text-sm font-semibold mb-1">What to analyse</p>
          <p style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "10px" }}>
            Select the systems Claude should focus on.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {OBJECTIVES.map((obj) => {
              const active = objectives.includes(obj.id);
              return (
                <button
                  key={obj.id}
                  onClick={() => toggleObjective(obj.id)}
                  style={{
                    border: `1px solid ${active ? "var(--primary)" : "var(--card-border)"}`,
                    background: active ? "var(--primary)" : "white",
                    color: active ? "white" : "var(--foreground)",
                    borderRadius: "4px",
                    padding: "5px 12px",
                    fontSize: "12px",
                    fontWeight: active ? 600 : 400,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  {obj.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Badges strip */}
        <div style={{ padding: "10px 20px", background: "#FAFAF8", borderBottom: "1px solid var(--card-border)", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ color: "var(--muted)", fontSize: "11px", fontWeight: 600, marginRight: "4px" }}>Powered by</span>
          <Badge label="Claude Opus 4.6" color="var(--primary)" />
          <Badge label="OneClickLCA" color="var(--primary)" />
          <span style={{ color: "var(--border)" }}>·</span>
          <Badge label="EN 15978" color="var(--primary)" />
          <Badge label="BREEAM" color="var(--primary)" />
          <Badge label="EU Taxonomy" color="var(--primary)" />
        </div>

        {/* Footer CTA */}
        <div style={{ padding: "14px 20px", background: "white" }} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5" style={{ color: "var(--muted)" }}>
            <Clock size={13} />
            <span className="text-xs">Claude reads your PDFs directly · ~30–60 seconds</span>
          </div>
          <button
            onClick={handleRunAnalysis}
            disabled={!hasFiles}
            style={{
              background: hasFiles ? "var(--primary)" : "var(--border)",
              color: hasFiles ? "white" : "var(--muted)",
              borderRadius: "4px", border: "none", padding: "9px 24px",
              fontSize: "14px", fontWeight: 500,
              cursor: hasFiles ? "pointer" : "not-allowed",
              transition: "all 0.15s ease",
            }}
          >
            Analyse Plans
          </button>
        </div>
      </div>
    </section>
  );
}
