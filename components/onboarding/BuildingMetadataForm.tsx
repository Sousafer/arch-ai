"use client";

import { useAppStore } from "@/stores/app.store";

const BUILDING_TYPES = [
  "Office",
  "Residential — Single Family",
  "Residential — Multi-Family",
  "Retail / Commercial",
  "Industrial",
  "Mixed-Use",
  "Education",
  "Healthcare",
  "Hotel / Hospitality",
  "Cultural / Museum",
  "Infrastructure",
  "Retrofit / Renovation",
];

const BREEAM_TARGETS = [
  "Outstanding (≥85%)",
  "Excellent (≥70%)",
  "Very Good (≥55%)",
  "Good (≥45%)",
  "Pass (≥30%)",
  "Not targeting BREEAM",
];

const OBJECTIVES = [
  { id: "lca", label: "LCA — EN 15978 (modules A1–D)" },
  { id: "breeam", label: "BREEAM Credits Assessment" },
  { id: "carbon", label: "Carbon Reduction Targets" },
  { id: "energy", label: "Energy Performance (EPC / EPBD)" },
  { id: "report", label: "Client Report Generation" },
];

const SYSTEMS = [
  { id: "envelope", label: "Building Envelope" },
  { id: "hvac", label: "HVAC Systems" },
  { id: "electrical", label: "Electrical Systems" },
  { id: "plumbing", label: "Plumbing & Sanitation" },
  { id: "lighting", label: "Lighting" },
  { id: "structure", label: "Structure & Foundation" },
  { id: "renewables", label: "Renewable Energy Systems" },
];

const EU_LOCATIONS = [
  "Lisboa, Portugal",
  "Porto, Portugal",
  "Madrid, Spain",
  "Barcelona, Spain",
  "London, United Kingdom",
  "Paris, France",
  "Berlin, Germany",
  "Amsterdam, Netherlands",
  "Brussels, Belgium",
  "Rome, Italy",
  "Milan, Italy",
  "Stockholm, Sweden",
  "Oslo, Norway",
  "Copenhagen, Denmark",
  "Warsaw, Poland",
  "Vienna, Austria",
  "Zurich, Switzerland",
  "Dublin, Ireland",
];

interface FieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

function Field({ label, required, children, hint }: FieldProps) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "5px" }}>
        {label}
        {required && <span style={{ color: "var(--danger)", marginLeft: "3px" }}>*</span>}
      </label>
      {children}
      {hint && (
        <p style={{ color: "var(--primary)", fontSize: "11px", marginTop: "3px" }}>{hint}</p>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "7px 10px",
  border: "1px solid var(--input-border)",
  borderRadius: "4px",
  fontSize: "13px",
  background: "white",
  color: "var(--foreground)",
  outline: "none",
};

export function BuildingMetadataForm() {
  const { metadata, setMetadata, uploadedFiles } = useAppStore();
  const hasFiles = uploadedFiles.length > 0;

  const toggleObjective = (id: string) => {
    const updated = metadata.objectives.includes(id)
      ? metadata.objectives.filter((o) => o !== id)
      : [...metadata.objectives, id];
    setMetadata({ objectives: updated });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const meta = metadata as any;
  const systems: string[] = meta.systems ?? [];
  const toggleSystem = (id: string) => {
    const updated = systems.includes(id)
      ? systems.filter((s: string) => s !== id)
      : [...systems, id];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setMetadata({ systems: updated } as any);
  };

  if (!hasFiles) {
    return (
      <div
        style={{
          border: "1px dashed var(--input-border)",
          borderRadius: "4px",
          padding: "32px 20px",
          textAlign: "center",
          color: "var(--muted)",
          background: "#FAFAF8",
        }}
      >
        <p className="text-sm font-medium">File details will appear here</p>
        <p className="text-xs mt-1">Upload plans or Memoria Descritiva to begin</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Field label="Project Name" required>
        <input
          style={inputStyle}
          value={metadata.projectName}
          onChange={(e) => setMetadata({ projectName: e.target.value })}
          placeholder="e.g. Edifício Verde — Lisboa"
        />
      </Field>

      <Field label="Building Type" required>
        <select
          style={inputStyle}
          value={metadata.buildingType}
          onChange={(e) => setMetadata({ buildingType: e.target.value })}
        >
          <option value="">Select type...</option>
          {BUILDING_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Gross Floor Area" required>
          <div className="flex gap-2">
            <input
              style={{ ...inputStyle, flex: 1 }}
              type="number"
              value={metadata.grossFloorArea}
              onChange={(e) => setMetadata({ grossFloorArea: e.target.value })}
              placeholder="e.g. 4500"
            />
            <select
              style={{ ...inputStyle, width: "60px", padding: "7px 6px" }}
              value={metadata.unit}
              onChange={(e) => setMetadata({ unit: e.target.value as "m2" | "ft2" })}
            >
              <option value="m2">m²</option>
              <option value="ft2">ft²</option>
            </select>
          </div>
        </Field>

        <Field label="Construction Year">
          <input
            style={inputStyle}
            type="number"
            min="1900"
            max="2030"
            value={metadata.constructionYear}
            onChange={(e) => setMetadata({ constructionYear: e.target.value })}
            placeholder="e.g. 2024"
          />
        </Field>
      </div>

      <Field
        label="Location"
        required
        hint={metadata.location ? "↳ EU climate zone & EN energy benchmarks applied" : undefined}
      >
        <input
          style={inputStyle}
          list="eu-locations"
          value={metadata.location}
          onChange={(e) => setMetadata({ location: e.target.value })}
          placeholder="City, Country"
        />
        <datalist id="eu-locations">
          {EU_LOCATIONS.map((l) => <option key={l} value={l} />)}
        </datalist>
      </Field>

      <Field label="BREEAM Target">
        <select
          style={inputStyle}
          value={meta.breeamTarget ?? ""}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onChange={(e) => setMetadata({ breeamTarget: e.target.value } as any)}
        >
          <option value="">Select target rating...</option>
          {BREEAM_TARGETS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </Field>

      {/* Systems to analyse */}
      <Field label="Systems to Analyse" required>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-1">
          {SYSTEMS.map((sys) => (
            <label
              key={sys.id}
              style={{ display: "flex", alignItems: "center", gap: "7px", cursor: "pointer", fontSize: "12px" }}
            >
              <input
                type="checkbox"
                checked={systems.includes(sys.id)}
                onChange={() => toggleSystem(sys.id)}
                style={{ accentColor: "var(--primary)", width: "13px", height: "13px" }}
              />
              {sys.label}
            </label>
          ))}
        </div>
      </Field>

      {/* Analysis objectives */}
      <Field label="Analysis Objectives" required>
        <div className="flex flex-col gap-2 mt-1">
          {OBJECTIVES.map((obj) => (
            <label
              key={obj.id}
              style={{ display: "flex", alignItems: "center", gap: "7px", cursor: "pointer", fontSize: "12px" }}
            >
              <input
                type="checkbox"
                checked={metadata.objectives.includes(obj.id)}
                onChange={() => toggleObjective(obj.id)}
                style={{ accentColor: "var(--primary)", width: "13px", height: "13px" }}
              />
              {obj.label}
            </label>
          ))}
        </div>
      </Field>

      <Field label="Client / Organisation">
        <input
          style={inputStyle}
          value={metadata.clientName}
          onChange={(e) => setMetadata({ clientName: e.target.value })}
          placeholder="Optional — used in report header"
        />
      </Field>
    </div>
  );
}
