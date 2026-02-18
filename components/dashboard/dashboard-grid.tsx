"use client";

import type { Dashboard } from "@/lib/types";

import { useState } from "react";
import { BarChart3, Calendar, ArrowRight, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SharePopover } from "@/components/ui/share-popover";
import { DashboardEditModal } from "./dashboard-edit-modal";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface DashboardGridProps {
  dashboards: Dashboard[];
  onSelectDashboard: (id: number) => void;
}

export function DashboardGrid({
  dashboards,
  onSelectDashboard,
}: DashboardGridProps) {
  const { t, tGroup, tDashboard } = useTranslation();
  const [editingDashboard, setEditingDashboard] = useState<Dashboard | null>(
    null
  );
  const { updateDashboard } = useQueryStore();

  const handleSaveDashboard = (dashboard: Dashboard) => {
    updateDashboard(dashboard);
    setEditingDashboard(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboards.map((dashboard) => (
          <div
            key={dashboard.id}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center">
                <BarChart3 className="text-blue-600" size={24} />
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {dashboard.widgets.length} {t("widgets")}
                </span>
                {dashboard.groups && dashboard.groups.length > 0 && (
                  <div className="flex gap-1 mt-1">
                    {dashboard.groups.map((group) => (
                      <span
                        key={group}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded border border-blue-200"
                      >
                        {tGroup(group)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              {tDashboard(dashboard.name)}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {tDashboard(dashboard.description)}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar size={14} />
                <span>{t("updatedToday")}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingDashboard(dashboard)}
                  className="p-2 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                >
                  <Edit size={16} />
                </button>
                <SharePopover
                  entityName={`dashboard: ${dashboard.name}`}
                  dashboard={{
                    name: dashboard.name,
                    description: dashboard.description,
                    widgets: dashboard.widgets.map((w) => ({
                      title: w.title,
                      userQuery: w.userQuery,
                      chartType: w.chartType,
                      data: w.data,
                    })),
                  }}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 group-hover:translate-x-1 transition-transform"
                  onClick={() => onSelectDashboard(dashboard.id)}
                >
                  {t("open")}
                  <ArrowRight size={14} />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingDashboard && (
        <DashboardEditModal
          dashboard={editingDashboard}
          onClose={() => setEditingDashboard(null)}
          onSave={handleSaveDashboard}
        />
      )}
    </>
  );
}
