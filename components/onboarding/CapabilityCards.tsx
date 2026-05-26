import { BarChart3, Leaf, Brain, FileOutput } from "lucide-react";

const CARDS = [
  {
    icon: <BarChart3 size={18} />,
    title: "LCA Analysis",
    subtitle: "EN 15978 · OneClickLCA",
    desc: "Full life cycle assessment across modules A1–D. Embodied and operational carbon, EU Taxonomy aligned.",
  },
  {
    icon: <Leaf size={18} />,
    title: "BREEAM Assessment",
    subtitle: "Envelope + all systems",
    desc: "Carbon reduction, energy efficiency, and BREEAM credits across envelope, HVAC, electrical, plumbing, and lighting.",
  },
  {
    icon: <Brain size={18} />,
    title: "AI Diagnosis",
    subtitle: "GPT-4o · EN norms",
    desc: "Identifies main performance gaps per building system and proposes actionable, norm-referenced solutions.",
  },
  {
    icon: <FileOutput size={18} />,
    title: "Client Reports",
    subtitle: "3 audience formats",
    desc: "Engineers get full technical annex. Architects get design-focused output. Building owners get an executive summary.",
  },
];

export function CapabilityCards() {
  return (
    <section className="px-8 py-6">
      <div className="grid grid-cols-4 gap-4">
        {CARDS.map((c) => (
          <div
            key={c.title}
            style={{
              border: "1px solid var(--card-border)",
              borderRadius: "4px",
              background: "white",
              padding: "16px",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "4px",
                background: "#E8F5EE",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "10px",
              }}
            >
              {c.icon}
            </div>
            <p className="font-semibold text-sm">{c.title}</p>
            <p
              style={{
                color: "var(--primary)",
                fontSize: "11px",
                fontWeight: 600,
                marginTop: "2px",
                marginBottom: "6px",
              }}
            >
              {c.subtitle}
            </p>
            <p style={{ color: "var(--muted)", fontSize: "12px", lineHeight: 1.5 }}>{c.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
