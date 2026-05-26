"use client";

import { useState } from "react";
import { useAppStore } from "@/stores/app.store";
import { TopNav } from "@/components/layout/TopNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { AnalysisStatusBar } from "@/components/layout/AnalysisStatusBar";
import { HeroSection } from "@/components/onboarding/HeroSection";
import { CapabilityCards } from "@/components/onboarding/CapabilityCards";
import { UploadPanel } from "@/components/onboarding/UploadPanel";
import { ProjectsTable } from "@/components/dashboard/ProjectsTable";
import { OneClickLCAModal } from "@/components/integrations/OneClickLCAModal";

export default function Home() {
  const { view, activeAnalysis } = useAppStore();
  const [oclModalOpen, setOclModalOpen] = useState(false);

  return (
    <div className="flex flex-col h-full">
      <TopNav />
      {activeAnalysis && <AnalysisStatusBar />}

      <div className="flex flex-1 overflow-hidden">
        <Sidebar onOpenOCLModal={() => setOclModalOpen(true)} />

        <main className="flex-1 overflow-y-auto" style={{ background: "var(--background)" }}>
          {view === "new" ? (
            <>
              <HeroSection />
              <CapabilityCards />
              <UploadPanel />
            </>
          ) : (
            <>
              <div
                style={{
                  padding: "20px 32px 16px",
                  borderBottom: "1px solid var(--border)",
                  background: "white",
                }}
              >
                <h1 style={{ fontSize: "20px", fontWeight: 500, letterSpacing: "-0.01em" }}>
                  Good morning, João
                </h1>
                <p style={{ color: "var(--muted)", fontSize: "13px", marginTop: "2px" }}>
                  3 projects · 1 analysis running · EN 15978 + BREEAM · 7 credits remaining
                </p>
              </div>
              <ProjectsTable />
            </>
          )}
        </main>
      </div>

      {oclModalOpen && <OneClickLCAModal onClose={() => setOclModalOpen(false)} />}
    </div>
  );
}
