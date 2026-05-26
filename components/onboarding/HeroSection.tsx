"use client";

import { ArrowRight, FileText } from "lucide-react";
import { useAppStore } from "@/stores/app.store";

export function HeroSection() {
  const { setView } = useAppStore();

  return (
    <section className="relative overflow-hidden">
      {/* Grid dot background */}
      <div className="grid-bg absolute inset-0 opacity-60" />

      <div className="relative px-8 py-12">
        <div className="max-w-2xl">
          {/* Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "#E8F5EE",
              color: "var(--primary)",
              border: "1px solid #B8DEC9",
              borderRadius: "4px",
              fontSize: "12px",
              fontWeight: 600,
              padding: "3px 10px",
              marginBottom: "20px",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "var(--primary)",
              }}
            />
            EN 15978 · BREEAM · EU Taxonomy · OneClickLCA
          </div>

          <h1
            style={{ fontSize: "30px", fontWeight: 500, lineHeight: 1.2, letterSpacing: "-0.02em" }}
          >
            Analyze your building&apos;s
            <br />
            environmental impact
          </h1>

          <p
            style={{ color: "var(--muted)", marginTop: "12px", fontSize: "15px", lineHeight: 1.6 }}
          >
            Upload building plans to run Life Cycle Assessment, carbon reduction analysis,
            <br />
            and generate client-ready reports in minutes.
          </p>

          <div className="flex items-center gap-3 mt-7">
            <button
              onClick={() => setView("new")}
              style={{
                background: "var(--primary)",
                color: "white",
                borderRadius: "4px",
                border: "none",
                padding: "9px 20px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
              className="hover:opacity-90 transition-opacity"
            >
              Start New Analysis
              <ArrowRight size={14} />
            </button>

            <button
              style={{
                background: "transparent",
                color: "var(--foreground)",
                borderRadius: "4px",
                border: "1px solid var(--border)",
                padding: "9px 20px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
              className="hover:bg-gray-50 transition-colors"
            >
              <FileText size={14} />
              View sample report
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
