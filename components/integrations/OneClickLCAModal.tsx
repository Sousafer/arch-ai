"use client";

import { useState } from "react";
import {
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Download,
  ExternalLink,
  ChevronDown,
  Wifi,
  WifiOff,
  Database,
  Settings,
  Info,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ConnectionStatus = "disconnected" | "testing" | "connected" | "error";
type Region = "Nordic" | "Central Europe" | "UK" | "Southern Europe";
type EPDDatabase = "EN 15804+A2" | "ICE Database v3" | "Ecoinvent 3.x";
type FunctionalUnit = "per m²" | "per building" | "per person";
type CarbonRegion = "EU average" | "Nordic" | "UK" | "Mediterranean";

interface OCLProject {
  id: string;
  name: string;
  type: string;
  syncStatus: "synced" | "pending" | "never";
  lastSynced: string | null;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const OCL_PROJECTS: OCLProject[] = [
  {
    id: "ocl-1",
    name: "Kontorhus Bjørvika",
    type: "Commercial / Office",
    syncStatus: "synced",
    lastSynced: "2024-03-18 14:32",
  },
  {
    id: "ocl-2",
    name: "Residential Block Grünerløkka",
    type: "Residential",
    syncStatus: "pending",
    lastSynced: "2024-03-01 09:15",
  },
  {
    id: "ocl-3",
    name: "Kulturhuset Extension",
    type: "Mixed-Use / Cultural",
    syncStatus: "never",
    lastSynced: null,
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
        paddingBottom: "8px",
        borderBottom: "1px solid var(--card-border)",
      }}
    >
      <span style={{ color: "var(--primary)" }}>{icon}</span>
      <h3 style={{ fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--muted)" }}>
        {title}
      </h3>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label style={{ fontSize: "12px", fontWeight: 500, display: "block", marginBottom: "4px", color: "var(--foreground)" }}>
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            border: "1px solid var(--card-border)",
            borderRadius: "4px",
            padding: "7px 28px 7px 10px",
            fontSize: "13px",
            appearance: "none",
            background: "white",
            cursor: "pointer",
            outline: "none",
            color: "var(--foreground)",
          }}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <ChevronDown
          size={12}
          style={{
            position: "absolute",
            right: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--muted)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

interface OneClickLCAModalProps {
  onClose: () => void;
}

export function OneClickLCAModal({ onClose }: OneClickLCAModalProps) {
  // API Connection state
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [region, setRegion] = useState<Region>("Nordic");
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [testMessage, setTestMessage] = useState<string | null>(null);

  // Database Settings state
  const [epdDb, setEpdDb] = useState<EPDDatabase>("EN 15804+A2");
  const [funcUnit, setFuncUnit] = useState<FunctionalUnit>("per m²");
  const [carbonRegion, setCarbonRegion] = useState<CarbonRegion>("Nordic");

  // Project sync state
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());

  const isConnected = connectionStatus === "connected";

  const handleTestConnection = () => {
    if (!apiKey.trim()) {
      setTestMessage("Please enter an API key first.");
      return;
    }
    setConnectionStatus("testing");
    setTestMessage(null);
    setTimeout(() => {
      if (apiKey.startsWith("ocl_")) {
        setConnectionStatus("connected");
        setTestMessage("Connection successful — OneClickLCA API v3.1 · Nordic region");
      } else {
        setConnectionStatus("error");
        setTestMessage("Invalid API key. Keys start with 'ocl_'. Check your OneClickLCA account settings.");
      }
    }, 1600);
  };

  const handleSaveConnect = () => {
    if (!isConnected && apiKey.trim()) {
      handleTestConnection();
    }
  };

  const handleImport = (projectId: string) => {
    setSyncingId(projectId);
    setTimeout(() => {
      setSyncingId(null);
      setImportedIds((prev) => new Set([...prev, projectId]));
    }, 2200);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          zIndex: 50,
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 51,
          width: "540px",
          maxHeight: "90vh",
          background: "white",
          borderRadius: "6px",
          border: "1px solid var(--card-border)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: "var(--font-inter, Inter, sans-serif)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--card-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "white",
            flexShrink: 0,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                width: "32px",
                height: "32px",
                background: "var(--primary)",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Database size={15} style={{ color: "white" }} />
            </div>
            <div>
              <h2 style={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.2 }}>OneClickLCA Integration</h2>
              <p style={{ fontSize: "11px", color: "var(--muted)" }}>LCA engine & EPD database connector</p>
            </div>
            {/* Connection Status Badge */}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                background: isConnected ? "#D1FAE5" : "#FEF2F2",
                color: isConnected ? "#1A5E3F" : "#B91C1C",
                borderRadius: "3px",
                padding: "2px 8px",
                fontSize: "11px",
                fontWeight: 600,
                marginLeft: "4px",
              }}
            >
              {isConnected
                ? <Wifi size={10} />
                : <WifiOff size={10} />
              }
              {isConnected ? "Connected" : "Not Connected"}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "var(--muted)",
              display: "flex",
              padding: "4px",
              borderRadius: "3px",
            }}
            className="hover:bg-gray-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ overflowY: "auto", padding: "20px" }} className="flex flex-col gap-6">
          {/* Section 1: API Connection */}
          <div>
            <SectionHeader icon={<Settings size={14} />} title="API Connection" />
            <div className="flex flex-col gap-3">
              {/* API Key Input */}
              <div>
                <label style={{ fontSize: "12px", fontWeight: 500, display: "block", marginBottom: "4px" }}>
                  API Key
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="ocl_••••••••••••••••••••••••"
                    style={{
                      width: "100%",
                      border: "1px solid var(--card-border)",
                      borderRadius: "4px",
                      padding: "7px 36px 7px 10px",
                      fontSize: "13px",
                      outline: "none",
                      fontFamily: "monospace",
                      boxSizing: "border-box",
                      color: "var(--foreground)",
                    }}
                  />
                  <button
                    onClick={() => setShowKey((v) => !v)}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--muted)",
                      display: "flex",
                      padding: "2px",
                    }}
                  >
                    {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "3px" }}>
                  Find your API key in OneClickLCA → Account → API Access
                </p>
              </div>

              <SelectField
                label="Region"
                value={region}
                options={["Nordic", "Central Europe", "UK", "Southern Europe"]}
                onChange={(v) => setRegion(v as Region)}
              />

              {/* Test Connection Result */}
              {testMessage && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "4px",
                    background: connectionStatus === "connected" ? "#F0FDF4" : "#FEF2F2",
                    border: `1px solid ${connectionStatus === "connected" ? "#BBF7D0" : "#FECACA"}`,
                  }}
                >
                  {connectionStatus === "connected"
                    ? <CheckCircle2 size={13} style={{ color: "#1A5E3F", flexShrink: 0, marginTop: "1px" }} />
                    : <XCircle size={13} style={{ color: "#B91C1C", flexShrink: 0, marginTop: "1px" }} />
                  }
                  <p style={{ fontSize: "12px", color: connectionStatus === "connected" ? "#1A5E3F" : "#B91C1C" }}>
                    {testMessage}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleTestConnection}
                  disabled={connectionStatus === "testing"}
                  style={{
                    flex: 1,
                    border: "1px solid var(--card-border)",
                    background: "white",
                    borderRadius: "4px",
                    padding: "7px 12px",
                    fontSize: "12px",
                    fontWeight: 500,
                    cursor: connectionStatus === "testing" ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "5px",
                    color: "var(--foreground)",
                  }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {connectionStatus === "testing" ? (
                    <>
                      <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Wifi size={12} />
                      Test Connection
                    </>
                  )}
                </button>
                <button
                  onClick={handleSaveConnect}
                  style={{
                    flex: 1,
                    background: "var(--primary)",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    padding: "7px 12px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "5px",
                  }}
                  className="hover:opacity-90 transition-opacity"
                >
                  {isConnected ? (
                    <>
                      <CheckCircle2 size={12} />
                      Saved & Connected
                    </>
                  ) : (
                    "Save & Connect"
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Database Settings (only when connected) */}
          {isConnected && (
            <div>
              <SectionHeader icon={<Database size={14} />} title="Database Settings" />
              <div className="flex flex-col gap-3">
                <SelectField
                  label="EPD Database"
                  value={epdDb}
                  options={["EN 15804+A2", "ICE Database v3", "Ecoinvent 3.x"]}
                  onChange={(v) => setEpdDb(v as EPDDatabase)}
                />
                <SelectField
                  label="Default Functional Unit"
                  value={funcUnit}
                  options={["per m²", "per building", "per person"]}
                  onChange={(v) => setFuncUnit(v as FunctionalUnit)}
                />
                <SelectField
                  label="Carbon Factor Region"
                  value={carbonRegion}
                  options={["EU average", "Nordic", "UK", "Mediterranean"]}
                  onChange={(v) => setCarbonRegion(v as CarbonRegion)}
                />
                <div
                  style={{
                    padding: "8px 10px",
                    background: "#EFF6FF",
                    border: "1px solid #BFDBFE",
                    borderRadius: "4px",
                    fontSize: "11px",
                    color: "#1D4ED8",
                  }}
                >
                  EN 15804+A2 is required for BREEAM Mat 01 evidence compliance. ICE v3 provides broader material coverage for feasibility studies.
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Project Sync (only when connected) */}
          {isConnected && (
            <div>
              <SectionHeader icon={<RefreshCw size={14} />} title="Project Sync" />
              <div className="flex flex-col gap-2">
                {OCL_PROJECTS.map((proj) => {
                  const isSyncing = syncingId === proj.id;
                  const isImported = importedIds.has(proj.id);
                  const effectiveStatus = isImported ? "synced" : proj.syncStatus;

                  const statusConfig = {
                    synced: { color: "#1A5E3F", bg: "#D1FAE5", label: "Synced" },
                    pending: { color: "#B45309", bg: "#FEF3C7", label: "Pending" },
                    never:   { color: "#6B7280", bg: "#F3F4F6", label: "Not synced" },
                  };
                  const sc = statusConfig[effectiveStatus];

                  return (
                    <div
                      key={proj.id}
                      style={{
                        border: "1px solid var(--card-border)",
                        borderRadius: "4px",
                        padding: "10px 12px",
                        background: "white",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: "13px", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{proj.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span style={{ fontSize: "11px", color: "var(--muted)" }}>{proj.type}</span>
                          {(proj.lastSynced || isImported) && (
                            <>
                              <span style={{ fontSize: "11px", color: "var(--muted)" }}>·</span>
                              <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                                Last sync: {isImported ? new Date().toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" }) : proj.lastSynced}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <span
                        style={{
                          background: sc.bg,
                          color: sc.color,
                          borderRadius: "3px",
                          padding: "1px 6px",
                          fontSize: "11px",
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        {sc.label}
                      </span>

                      <button
                        onClick={() => !isSyncing && !isImported && handleImport(proj.id)}
                        disabled={isSyncing || effectiveStatus === "synced"}
                        style={{
                          border: "1px solid var(--card-border)",
                          background: effectiveStatus === "synced" ? "#F9FAFB" : "white",
                          borderRadius: "4px",
                          padding: "5px 10px",
                          fontSize: "11px",
                          fontWeight: 500,
                          cursor: effectiveStatus === "synced" ? "not-allowed" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          color: effectiveStatus === "synced" ? "var(--muted)" : "var(--foreground)",
                          flexShrink: 0,
                        }}
                        className={effectiveStatus !== "synced" ? "hover:bg-gray-50 transition-colors" : ""}
                      >
                        {isSyncing ? (
                          <>
                            <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} />
                            Importing...
                          </>
                        ) : effectiveStatus === "synced" ? (
                          <>
                            <CheckCircle2 size={11} style={{ color: "#1A5E3F" }} />
                            Imported
                          </>
                        ) : (
                          <>
                            <Download size={11} />
                            Import
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 4: About */}
          <div>
            <SectionHeader icon={<Info size={14} />} title="About OneClickLCA" />
            <div
              style={{
                padding: "12px 14px",
                background: "#FAFAF8",
                border: "1px solid var(--card-border)",
                borderRadius: "4px",
              }}
            >
              <p style={{ fontSize: "12px", color: "var(--foreground)", lineHeight: 1.6, marginBottom: "10px" }}>
                <strong>OneClickLCA</strong> is a cloud-based Life Cycle Assessment (LCA) tool used by over 170,000 construction professionals in 170+ countries. It provides access to 200,000+ EPDs and supports EN 15978, BREEAM Mat, LEED v4, and EU Taxonomy reporting.
              </p>
              <p style={{ fontSize: "12px", color: "var(--muted)", lineHeight: 1.6, marginBottom: "12px" }}>
                When connected, ArchAI pulls material EPD data, LCA module values, and carbon factors directly from your OneClickLCA project database, ensuring all analysis is backed by certified product data.
              </p>
              <div className="flex gap-3">
                <a
                  href="https://www.oneclicklca.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "12px",
                    color: "var(--primary)",
                    fontWeight: 500,
                    textDecoration: "none",
                  }}
                  className="hover:underline"
                >
                  <ExternalLink size={12} />
                  OneClickLCA Website
                </a>
                <span style={{ color: "var(--muted)", fontSize: "12px" }}>·</span>
                <a
                  href="https://www.oneclicklca.com/support/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "12px",
                    color: "var(--primary)",
                    fontWeight: 500,
                    textDecoration: "none",
                  }}
                  className="hover:underline"
                >
                  <ExternalLink size={12} />
                  API Documentation
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid var(--card-border)",
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
            flexShrink: 0,
            background: "#FAFAF8",
          }}
        >
          <button
            onClick={onClose}
            style={{
              border: "1px solid var(--card-border)",
              background: "white",
              borderRadius: "4px",
              padding: "7px 16px",
              fontSize: "13px",
              cursor: "pointer",
              color: "var(--foreground)",
            }}
            className="hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          {isConnected && (
            <button
              style={{
                background: "var(--primary)",
                color: "white",
                border: "none",
                borderRadius: "4px",
                padding: "7px 16px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
              className="hover:opacity-90 transition-opacity"
              onClick={onClose}
            >
              Save Settings
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}
