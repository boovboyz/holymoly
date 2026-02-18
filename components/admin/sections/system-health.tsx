"use client";

import { Activity, Cpu, HardDrive, Zap } from "lucide-react";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function SystemHealth() {
  const { t } = useTranslation();
  // Placeholder data
  const metrics = [
    {
      label: t("apiUptime"),
      value: "99.98%",
      icon: Activity,
      status: "healthy",
      trend: "+0.02%",
    },
    {
      label: t("cpuUsage"),
      value: "34%",
      icon: Cpu,
      status: "healthy",
      trend: "-2%",
    },
    {
      label: t("storageUsed"),
      value: "2.4 TB / 10 TB",
      icon: HardDrive,
      status: "healthy",
      trend: "+0.1 TB",
    },
    {
      label: t("queryPerformance"),
      value: "245ms avg",
      icon: Zap,
      status: "healthy",
      trend: "-15ms",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          {t("systemHealth")}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t("monitorSystemPerformance")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {metrics.map((metric, idx) => {
          const Icon = metric.icon;
          return (
            <div
              key={idx}
              className="bg-card border border-border rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="text-primary" size={24} />
                </div>
                <span className="text-xs bg-green-500/20 text-green-700 px-2 py-1 rounded-full">
                  {metric.status === "healthy"
                    ? `● ${t("healthy")}`
                    : `● ${t("warning")}`}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-1">
                {metric.label}
              </p>
              <p className="text-2xl font-bold text-foreground">
                {metric.value}
              </p>
              <p className="text-xs text-green-600 mt-2">{metric.trend}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          {t("recentEvents")}
        </h2>
        <div className="space-y-3">
          {[
            { time: "2 hours ago", event: t("databaseBackupCompleted") },
            { time: "4 hours ago", event: t("queryCacheCleared") },
            { time: "6 hours ago", event: t("systemMaintenanceCompleted") },
            { time: "1 day ago", event: t("newDataSourceConnected") },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-3 border-b border-border last:border-0"
            >
              <p className="text-sm text-foreground">{item.event}</p>
              <p className="text-xs text-muted-foreground">{item.time}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
