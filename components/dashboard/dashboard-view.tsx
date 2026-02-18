"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DashboardGrid } from "./dashboard-grid";
import { DashboardBuilder } from "./dashboard-builder";
import { DashboardDetail } from "./dashboard-detail";
import { getCurrentUser } from "@/lib/utils";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function DashboardView() {
  const { t, tGroup } = useTranslation();
  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [showBuilder, setShowBuilder] = useState<boolean>(false);
  const [selectedDashboardId, setSelectedDashboardId] = useState<number | null>(
    null
  );

  const { dashboards, addDashboard } = useQueryStore();
  const accessibleDashboards = dashboards.filter((dashboard) =>
    selectedGroups.length === 0
      ? dashboard.groups.length === 0 ||
      dashboard.groups.some((g) =>
        user.groups.some((ug) => ug.groupName === g)
      )
      : dashboard.groups.some((g) => selectedGroups.includes(g))
  );

  const handleCreateDashboard = (
    name: string,
    description: string,
    groups: string[]
  ) => {
    const newDashboard = {
      id: Date.now(),
      name,
      description,
      widgets: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      groups,
    };
    addDashboard(newDashboard);
    setShowBuilder(false);
  };

  if (selectedDashboardId) {
    return (
      <DashboardDetail
        dashboardId={selectedDashboardId}
        onBack={() => setSelectedDashboardId(null)}
      />
    );
  }

  if (showBuilder) {
    return (
      <DashboardBuilder
        onClose={() => setShowBuilder(false)}
        onCreate={handleCreateDashboard}
      />
    );
  }

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">
                {t("dashboards")}
              </h1>
              <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                Sentinela Insurance AI
              </span>
            </div>
            <p className="text-muted-foreground mt-1">{t("createAndManage")}</p>
          </div>
          <Button
            onClick={() => setShowBuilder(true)}
            className="gap-2 bg-primary hover:bg-primary/90"
          >
            <Plus size={18} />
            {t("newDashboard")}
          </Button>
        </div>

        {/* Group filter chip selector */}
        <div className="mb-6">
          <Label className="text-sm font-medium text-foreground mb-2">
            {t("filterByGroups")}
          </Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {userGroups.map((group) => (
              <button
                type="button"
                key={group}
                className={`px-3 py-1 rounded border text-xs ${selectedGroups.includes(group)
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-muted text-foreground border-border"
                  }`}
                onClick={() =>
                  setSelectedGroups((prev) =>
                    prev.includes(group)
                      ? prev.filter((g) => g !== group)
                      : [...prev, group]
                  )
                }
              >
                {tGroup(group)}
              </button>
            ))}
            {userGroups.length === 0 && (
              <span className="text-xs text-muted-foreground">
                {t("noGroups")}
              </span>
            )}
          </div>
        </div>

        <DashboardGrid
          dashboards={accessibleDashboards}
          onSelectDashboard={setSelectedDashboardId}
        />
      </div>
    </div>
  );
}
