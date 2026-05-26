"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileCheck, AlertCircle, X, Loader2 } from "lucide-react";
import { useAppStore, type UploadedFile } from "@/stores/app.store";
import { storeFile } from "@/lib/file-store";

const ACCEPTED = {
  "application/pdf": [".pdf"],
  "application/octet-stream": [".ifc", ".dwg", ".rvt"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ ext }: { ext: string }) {
  const colors: Record<string, string> = {
    pdf: "#E53935",
    ifc: "#1565C0",
    dwg: "#F57C00",
    rvt: "#6A1B9A",
    doc: "#1A5E3F",
    docx: "#1A5E3F",
  };
  return (
    <div
      style={{
        width: "32px",
        height: "32px",
        borderRadius: "4px",
        background: colors[ext] ?? "#555",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "9px",
        fontWeight: 700,
        letterSpacing: "0.5px",
        flexShrink: 0,
      }}
    >
      {ext.toUpperCase()}
    </div>
  );
}

export function FileDropzone() {
  const { uploadedFiles, addFile, updateFileProgress, removeFile, setMetadata } = useAppStore();

  const onDrop = useCallback(
    (accepted: File[]) => {
      accepted.forEach((file) => {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
        const id = Math.random().toString(36).slice(2);
        const uploaded: UploadedFile = {
          id,
          name: file.name,
          size: file.size,
          type: ext,
          progress: 0,
          status: "uploading",
        };
        addFile(uploaded);
        storeFile(id, file); // keep actual File object for API upload

        // Auto-fill project name from first file
        if (uploadedFiles.length === 0) {
          const name = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
          setMetadata({ projectName: name });
        }

        // Simulate upload progress
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 18 + 5;
          if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            updateFileProgress(id, 100, "done");
          } else {
            updateFileProgress(id, progress);
          }
        }, 300);
      });
    },
    [uploadedFiles, addFile, updateFileProgress, setMetadata]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: 2 * 1024 * 1024 * 1024,
  });

  return (
    <div className="flex flex-col gap-3">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? "var(--primary)" : "var(--input-border)"}`,
          borderRadius: "4px",
          background: isDragActive ? "#E8F5EE" : "white",
          padding: "32px 20px",
          textAlign: "center",
          cursor: "pointer",
          transition: "all 0.15s ease",
        }}
      >
        <input {...getInputProps()} />
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "8px",
            background: isDragActive ? "#B8DEC9" : "var(--muted-bg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 12px",
          }}
        >
          <Upload size={18} style={{ color: isDragActive ? "var(--primary)" : "var(--muted)" }} />
        </div>
        <p className="text-sm font-medium">
          {isDragActive ? "Release to upload" : "Drop your building files here"}
        </p>
        <p style={{ color: "var(--muted)", fontSize: "12px", marginTop: "4px" }}>
          or click to browse
        </p>
        <div style={{ marginTop: "10px" }}>
          <p
            style={{
              color: "var(--muted)",
              fontSize: "11px",
              fontWeight: 500,
              letterSpacing: "0.5px",
            }}
          >
            PDF · IFC · DWG · RVT · Max 2 GB per file
          </p>
          <p style={{ color: "var(--muted)", fontSize: "11px", marginTop: "3px" }}>
            DOC · DOCX — Memoria Descritiva accepted
          </p>
        </div>
      </div>

      {/* Uploaded files list */}
      {uploadedFiles.length > 0 && (
        <div
          style={{
            border: "1px solid var(--card-border)",
            borderRadius: "4px",
            background: "white",
            overflow: "hidden",
          }}
        >
          {uploadedFiles.map((f, i) => (
            <div
              key={f.id}
              style={{
                borderTop: i === 0 ? "none" : "1px solid var(--card-border)",
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <FileIcon ext={f.type} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{f.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  {f.status === "uploading" && (
                    <>
                      <div
                        style={{
                          flex: 1,
                          height: "3px",
                          background: "var(--border)",
                          borderRadius: "2px",
                        }}
                      >
                        <div
                          style={{
                            height: "3px",
                            background: "var(--primary)",
                            width: `${f.progress}%`,
                            borderRadius: "2px",
                            transition: "width 0.3s ease",
                          }}
                        />
                      </div>
                      <span style={{ color: "var(--muted)", fontSize: "11px", whiteSpace: "nowrap" }}>
                        {Math.round(f.progress)}%
                      </span>
                    </>
                  )}
                  {f.status === "done" && (
                    <span style={{ color: "var(--success)", fontSize: "11px" }}>
                      {formatSize(f.size)}
                    </span>
                  )}
                  {f.status === "error" && (
                    <span style={{ color: "var(--danger)", fontSize: "11px" }}>Upload failed</span>
                  )}
                </div>
              </div>
              {f.status === "uploading" && (
                <Loader2 size={14} style={{ color: "var(--muted)" }} className="animate-spin shrink-0" />
              )}
              {f.status === "done" && (
                <FileCheck size={14} style={{ color: "var(--success)", flexShrink: 0 }} />
              )}
              {f.status === "error" && (
                <AlertCircle size={14} style={{ color: "var(--danger)", flexShrink: 0 }} />
              )}
              <button
                onClick={() => removeFile(f.id)}
                style={{ color: "var(--muted)", padding: "2px", flexShrink: 0 }}
                className="hover:text-gray-700 rounded"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
