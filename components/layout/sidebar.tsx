"use client";

import type { ViewType } from "@/lib/types";

import {
  MessageSquare,
  LayoutDashboard,
  Zap,
  BookOpen,
  SettingsIcon,
} from "lucide-react";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const { t } = useTranslation();
  const menuItems: {
    id: ViewType;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[] = [
      { id: "query", label: t("query"), icon: MessageSquare },
      { id: "dashboard", label: t("dashboards"), icon: LayoutDashboard },
      { id: "agents", label: t("agents"), icon: Zap },
      { id: "knowledge", label: t("knowledgeBase"), icon: BookOpen },
    ];

  return (
    <aside className="w-56 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Compact brand mark */}
      <div className="px-4 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <span className="text-white font-bold text-xs">R</span>
          </div>
          <span className="font-semibold text-sm text-sidebar-foreground tracking-tight">
            Workspace
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col justify-between">
        <div className="flex-1 p-3 space-y-0.5">
          <p className="text-[10px] font-semibold text-sidebar-foreground/40 uppercase tracking-[0.12em] px-3 mb-2">
            Navigation
          </p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all text-sm ${isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  }`}
              >
                <Icon
                  size={17}
                  className={isActive ? "" : "opacity-70"}
                />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={() => onViewChange("admin")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all text-sm ${currentView === "admin"
                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              }`}
          >
            <SettingsIcon
              size={17}
              className={currentView === "admin" ? "" : "opacity-70"}
            />
            <span className="font-medium">{t("admin")}</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}
