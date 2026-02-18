"use client";

import type { Language } from "@/lib/types";

import { X } from "lucide-react";
import { useState } from "react";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function AccountSettingsMenu({
  onClose,
}: {
  onClose: () => void;
}) {
  const { t } = useTranslation();
  // Placeholder state for user settings
  const [displayName, setDisplayName] = useState<string>("Jane Doe");
  const [email, setEmail] = useState<string>("jane.doe@email.com");
  const [theme, setTheme] = useState<string>("system");
  const { language, setLanguage } = useQueryStore();
  const [localLanguage, setLocalLanguage] = useState<Language>(language);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-card rounded-lg shadow-xl w-full max-w-md p-6 relative border border-border animate-fade-in">
        <button
          className="absolute top-3 right-3 p-1 rounded hover:bg-muted"
          onClick={onClose}
          aria-label="Close settings"
        >
          <X size={18} />
        </button>
        <h2 className="text-xl font-bold mb-2 text-foreground">
          {t("accountSettings")}
        </h2>
        <p className="text-xs text-muted-foreground mb-6">
          {t("updateProfile")}
        </p>
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">
              {t("displayName")}
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">
              {t("email")}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">
              {t("theme")}
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full px-3 py-2 rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="system">{t("system")}</option>
              <option value="light">{t("light")}</option>
              <option value="dark">{t("dark")}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">
              {t("language")}
            </label>
            <select
              value={localLanguage}
              onChange={(e) => setLocalLanguage(e.target.value as Language)}
              className="w-full px-3 py-2 rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary bg-no-repeat bg-left"
            >
              <option value="English">🇺🇸 English</option>
              <option value="Spanish">🇪🇸 Spanish</option>
              <option value="French">🇫🇷 French</option>
              <option value="German">🇩🇪 German</option>
              <option value="Chinese">🇨🇳 Chinese</option>
              <option value="Japanese">🇯🇵 Japanese</option>
              <option value="Portuguese">🇵🇹 Portuguese</option>
              <option value="Hindi">🇮🇳 Hindi</option>
            </select>
          </div>
          <button
            type="button"
            className="w-full mt-4 py-2 rounded bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
            onClick={() => {
              setLanguage(localLanguage);
              onClose();
            }}
          >
            {t("saveChanges")}
          </button>
        </form>
      </div>
    </div>
  );
}
