"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function GeneralSettings() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState({
    platformName: "Ryze AI/BI",
    timezone: "UTC",
    language: "English",
    maxQueryTimeout: "300",
    maxDashboards: "100",
    enableNotifications: true,
    enableAutoBackup: true,
  });

  const handleChange = (key: string, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          {t("generalSettings")}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t("configurePlatformSettings")}
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("platformName")}
            </label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => handleChange("platformName", e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("timezone")}
            </label>
            <select
              value={settings.timezone}
              onChange={(e) => handleChange("timezone", e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option>UTC</option>
              <option>EST</option>
              <option>CST</option>
              <option>PST</option>
              <option>GMT</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("queryTimeout")}
            </label>
            <input
              type="number"
              value={settings.maxQueryTimeout}
              onChange={(e) => handleChange("maxQueryTimeout", e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("maxDashboardsPerUser")}
            </label>
            <input
              type="number"
              value={settings.maxDashboards}
              onChange={(e) => handleChange("maxDashboards", e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="border-t border-border pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">
                {t("enableNotifications")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("sendAlertsForAgentCompletions")}
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.enableNotifications}
              onChange={(e) =>
                handleChange("enableNotifications", e.target.checked)
              }
              className="w-5 h-5 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">
                {t("enableAutoBackup")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("automaticallyBackupDataDaily")}
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.enableAutoBackup}
              onChange={(e) =>
                handleChange("enableAutoBackup", e.target.checked)
              }
              className="w-5 h-5 rounded"
            />
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-border">
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            <Save size={18} />
            {t("saveChanges")}
          </Button>
        </div>
      </div>
    </div>
  );
}
