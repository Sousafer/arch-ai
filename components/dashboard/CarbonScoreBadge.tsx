const GRADE_COLORS: Record<string, { bg: string; text: string }> = {
  "A+": { bg: "#E8F5EE", text: "#1A5E3F" },
  A:   { bg: "#DCFCE7", text: "#166534" },
  B:   { bg: "#ECFCCB", text: "#3F6212" },
  C:   { bg: "#FEF3C7", text: "#854D0E" },
  D:   { bg: "#FFE4E6", text: "#9F1239" },
  F:   { bg: "#FEE2E2", text: "#7F1D1D" },
};

export function CarbonScoreBadge({
  grade,
  raw,
}: {
  grade: string;
  raw: number;
}) {
  const colors = GRADE_COLORS[grade] ?? GRADE_COLORS["C"];
  return (
    <div className="flex items-center gap-2">
      <span
        style={{
          ...colors,
          borderRadius: "4px",
          padding: "2px 8px",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "0.5px",
        }}
      >
        {grade}
      </span>
      <span style={{ color: "#374151", fontSize: "12px", fontWeight: 500 }}>
        {raw.toFixed(1)}{" "}
        <span style={{ color: "#6B7280", fontWeight: 400 }}>kgCO₂e/m²</span>
      </span>
    </div>
  );
}
