"use client";

import { useState } from "react";
import {
  Settings,
  Database,
  Key,
  Users,
  BarChart3,
  Shield,
  FileText,
} from "lucide-react";
import { GeneralSettings } from "./sections/general-settings";
import { DataSourceConfig } from "./sections/data-source-config";
import { ApiKeyManagement } from "./sections/api-key-management";
import { UserManagement } from "./sections/user-management";
import { SystemHealth } from "./sections/system-health";
import { SecuritySettings } from "./sections/security-settings";
import { ActivityLogs } from "./sections/activity-logs";
import { useTranslation } from "@/lib/hooks/useTranslation";

type AdminTab =
  | "general"
  | "datasource"
  | "apikeys"
  | "users"
  | "health"
  | "security"
  | "activitylogs";

export function AdminPanel() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<AdminTab>("general");

  const tabs = [
    { id: "general", label: t("general"), icon: Settings },
    { id: "datasource", label: t("dataSources"), icon: Database },
    { id: "apikeys", label: t("apiKeys"), icon: Key },
    { id: "users", label: t("users"), icon: Users },
    { id: "health", label: t("systemHealth"), icon: BarChart3 },
    { id: "security", label: t("security"), icon: Shield },
    { id: "activitylogs", label: t("activityLogs"), icon: FileText },
  ];

  return (
    <div className="flex h-full bg-background">
      {/* Sidebar Navigation */}
      <div className="w-56 border-r border-border bg-card">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">
            {t("administration")}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {t("manageSystemSettings")}
          </p>
        </div>

        <nav className="p-4 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-background"
                }`}
              >
                <Icon size={18} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="max-w-4xl">
            {activeTab === "general" && <GeneralSettings />}
            {activeTab === "datasource" && <DataSourceConfig />}
            {activeTab === "apikeys" && <ApiKeyManagement />}
            {activeTab === "users" && <UserManagement />}
            {activeTab === "health" && <SystemHealth />}
            {activeTab === "security" && <SecuritySettings />}
            {activeTab === "activitylogs" && <ActivityLogs />}
          </div>
        </div>
      </div>
    </div>
  );
}
