"use client";

import { LayoutDashboard, BookOpen, Settings, Bell, ChevronDown } from "lucide-react";
import { useAppStore } from "@/stores/app.store";

export function TopNav() {
  const { view, setView } = useAppStore();

  return (
    <header
      style={{ height: "var(--nav-height)", borderBottom: "1px solid var(--border)" }}
      className="flex items-center px-5 gap-6 bg-white sticky top-0 z-50 shrink-0"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-4">
        <div
          style={{ background: "var(--primary)", borderRadius: "4px" }}
          className="w-7 h-7 flex items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1L15 13H1L8 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M5 10H11M6.5 7H9.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
        <span className="font-semibold text-[15px] tracking-tight">ArchAI</span>
      </div>

      {/* Nav links */}
      <nav className="flex items-center gap-1 flex-1">
        <NavLink
          icon={<LayoutDashboard size={14} />}
          label="Projects"
          active={view === "dashboard"}
          onClick={() => setView("dashboard")}
        />
        <NavLink
          icon={<BookOpen size={14} />}
          label="Docs"
          active={false}
          onClick={() => {}}
        />
        <NavLink
          icon={<Settings size={14} />}
          label="Settings"
          active={false}
          onClick={() => {}}
        />
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <button
          style={{ color: "var(--muted)" }}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
        >
          <Bell size={16} />
        </button>
        <div className="flex items-center gap-2 cursor-pointer group">
          <div
            style={{ background: "var(--primary)", borderRadius: "50%" }}
            className="w-7 h-7 flex items-center justify-center text-white text-xs font-semibold"
          >
            JA
          </div>
          <span className="text-sm font-medium">João Architect</span>
          <ChevronDown size={13} style={{ color: "var(--muted)" }} />
        </div>
      </div>
    </header>
  );
}

function NavLink({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        color: active ? "var(--foreground)" : "var(--muted)",
        background: active ? "var(--muted-bg)" : "transparent",
        borderRadius: "4px",
      }}
      className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium hover:bg-gray-100 transition-colors"
    >
      {icon}
      {label}
    </button>
  );
}
