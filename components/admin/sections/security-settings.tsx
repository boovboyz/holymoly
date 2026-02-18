"use client";

import { useState } from "react";
import { Shield, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function SecuritySettings() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState({
    twoFactorAuth: true,
    ipWhitelist: true,
    sessionTimeout: "30",
    passwordExpiry: "90",
    enforceSSL: true,
    auditLogging: true,
  });

  const handleChange = (key: string, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          {t("securitySettings")}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t("configureSecurityPolicies")}
        </p>
      </div>

      <div className="space-y-6">
        {/* Authentication */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Lock size={20} />
            {t("authentication")}
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">
                  {t("twoFactorAuthentication")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("require2FAForAllUsers")}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.twoFactorAuth}
                onChange={(e) =>
                  handleChange("twoFactorAuth", e.target.checked)
                }
                className="w-5 h-5 rounded"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div>
                <p className="font-medium text-foreground">
                  {t("ipWhitelist")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("restrictAccessByIP")}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.ipWhitelist}
                onChange={(e) => handleChange("ipWhitelist", e.target.checked)}
                className="w-5 h-5 rounded"
              />
            </div>

            <div className="pt-4 border-t border-border">
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("sessionTimeoutMinutes")}
              </label>
              <input
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) => handleChange("sessionTimeout", e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Password Policy */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield size={20} />
            {t("passwordPolicy")}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("passwordExpiryDays")}
              </label>
              <input
                type="number"
                value={settings.passwordExpiry}
                onChange={(e) => handleChange("passwordExpiry", e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">
                    {t("enforceSSL")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("requireEncryptedConnections")}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enforceSSL}
                  onChange={(e) => handleChange("enforceSSL", e.target.checked)}
                  className="w-5 h-5 rounded"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Audit & Logging */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertCircle size={20} />
            {t("auditLogging")}
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">
                  {t("auditLogging")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("logAllUserActions")}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.auditLogging}
                onChange={(e) => handleChange("auditLogging", e.target.checked)}
                className="w-5 h-5 rounded"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            {t("saveChanges")}
          </Button>
        </div>
      </div>
    </div>
  );
}
