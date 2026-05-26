"use client";

import { Plus, Building2, FileText, FolderOpen, ChevronRight, Database } from "lucide-react";
import { useAppStore } from "@/stores/app.store";

interface SidebarProps {
  onOpenOCLModal?: () => void;
}

export function Sidebar({ onOpenOCLModal }: SidebarProps) {
  const { projects, view, setView } = useAppStore();

  return (
    <aside
      style={{
        width: "var(--sidebar-width)",
        borderRight: "1px solid var(--border)",
        background: "#FAFAF8",
      }}
      className="shrink-0 flex flex-col h-full overflow-y-auto"
    >
      {/* New project button */}
      <div className="p-3">
        <button
          onClick={() => setView("new")}
          style={{
            background: "var(--primary)",
            color: "white",
            borderRadius: "4px",
            width: "100%",
          }}
          className="flex items-center justify-center gap-2 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus size={14} />
          New Analysis
        </button>
      </div>

      <div style={{ borderTop: "1px solid var(--border)" }} />

      {/* Recent projects */}
      <div className="p-3">
        <p
          style={{ color: "var(--muted)" }}
          className="text-[11px] font-semibold uppercase tracking-wider px-2 mb-2"
        >
          Recent Projects
        </p>
        <div className="flex flex-col gap-0.5">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setView("dashboard")}
              style={{ borderRadius: "4px", color: "var(--foreground)" }}
              className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-gray-100 transition-colors text-left w-full group"
            >
              <Building2 size={13} style={{ color: "var(--muted)", flexShrink: 0 }} />
              <span className="truncate flex-1">{p.name}</span>
              <ChevronRight
                size={12}
                style={{ color: "var(--muted)" }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </button>
          ))}
        </div>
      </div>

      <div style={{ borderTop: "1px solid var(--border)" }} />

      {/* Other links */}
      <div className="p-3">
        <p
          style={{ color: "var(--muted)" }}
          className="text-[11px] font-semibold uppercase tracking-wider px-2 mb-2"
        >
          Resources
        </p>
        <div className="flex flex-col gap-0.5">
          <SidebarLink icon={<FolderOpen size={13} />} label="Templates" />
          <SidebarLink icon={<FileText size={13} />} label="My Reports" />
        </div>
      </div>

      {/* Bottom: OneClickLCA integration + usage indicator */}
      <div className="mt-auto p-3 flex flex-col gap-2">
        {/* OneClickLCA Integration Badge */}
        <button
          onClick={onOpenOCLModal}
          style={{
            border: "1px solid var(--card-border)",
            borderRadius: "4px",
            background: "white",
            padding: "8px 10px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            width: "100%",
            textAlign: "left",
          }}
          className="hover:bg-gray-50 transition-colors"
        >
          <div
            style={{
              width: "22px",
              height: "22px",
              background: "var(--primary)",
              borderRadius: "3px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Database size={12} style={{ color: "white" }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, lineHeight: 1.2 }}>OneClickLCA</p>
            <p style={{ fontSize: "10px", color: "var(--muted)" }}>Connect LCA engine</p>
          </div>
          <span
            style={{
              background: "#FEF2F2",
              color: "#B91C1C",
              borderRadius: "3px",
              padding: "1px 5px",
              fontSize: "9px",
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            Off
          </span>
        </button>

        <div
          style={{ border: "1px solid var(--card-border)", borderRadius: "4px", background: "white" }}
          className="p-3"
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-[12px] font-medium">Analysis Credits</span>
            <span style={{ color: "var(--primary)" }} className="text-[12px] font-semibold">
              7 / 10
            </span>
          </div>
          <div
            style={{ background: "var(--border)", borderRadius: "2px", height: "4px" }}
            className="w-full"
          >
            <div
              style={{
                background: "var(--primary)",
                width: "70%",
                borderRadius: "2px",
                height: "4px",
              }}
            />
          </div>
          <p style={{ color: "var(--muted)" }} className="text-[11px] mt-1.5">
            Resets in 12 days
          </p>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      style={{ borderRadius: "4px", color: "var(--muted)" }}
      className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-gray-100 hover:text-gray-900 transition-colors text-left w-full"
    >
      {icon}
      {label}
    </button>
  );
}
