"use client";

import { useState } from "react";
import { Plus, Copy, Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface ApiKey {
  id: number;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  status: "active" | "revoked";
}

export function ApiKeyManagement() {
  const { t } = useTranslation();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    {
      id: 1,
      name: "Production API Key",
      key: "ryze_prod_abc123def456ghi789jkl",
      created: "30 days ago",
      lastUsed: "2 hours ago",
      status: "active",
    },
    {
      id: 2,
      name: "Development API Key",
      key: "ryze_dev_xyz789uvw456rst123opq",
      created: "15 days ago",
      lastUsed: "1 hour ago",
      status: "active",
    },
  ]);

  const [showForm, setShowForm] = useState<boolean>(false);
  const [newKeyName, setNewKeyName] = useState<string>("");
  const [visibleKeys, setVisibleKeys] = useState<number[]>([]);

  const toggleKeyVisibility = (id: number) => {
    setVisibleKeys((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
    );
  };

  const handleCreateKey = () => {
    if (newKeyName.trim()) {
      const newKey = `ryze_${Math.random().toString(36).substring(2, 15)}`;
      setApiKeys([
        ...apiKeys,
        {
          id: apiKeys.length + 1,
          name: newKeyName,
          key: newKey,
          created: "Just now",
          lastUsed: "Never",
          status: "active",
        },
      ]);
      setNewKeyName("");
      setShowForm(false);
    }
  };

  const maskKey = (key: string) => {
    return key.substring(0, 10) + "..." + key.substring(key.length - 10);
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t("apiKeys")}</h1>
          <p className="text-muted-foreground mt-1">{t("manageApiKeys")}</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus size={18} />
          {t("generateKey")}
        </Button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("keyName")}
            </label>
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="e.g., Production API Key"
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              className="bg-transparent"
            >
              {t("cancel")}
            </Button>
            <Button
              onClick={handleCreateKey}
              className="bg-primary hover:bg-primary/90"
            >
              {t("generate")}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {apiKeys.map((apiKey) => (
          <div
            key={apiKey.id}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground text-lg">
                  {apiKey.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {visibleKeys.includes(apiKey.id)
                    ? apiKey.key
                    : maskKey(apiKey.key)}
                </p>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  apiKey.status === "active"
                    ? "bg-green-500/20 text-green-700"
                    : "bg-red-500/20 text-red-700"
                }`}
              >
                {apiKey.status === "active"
                  ? `● ${t("active")}`
                  : `● ${t("revoked")}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-border">
              <div>
                <p className="text-xs text-muted-foreground">{t("created")}</p>
                <p className="text-sm font-medium text-foreground">
                  {apiKey.created}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("lastRun")}</p>
                <p className="text-sm font-medium text-foreground">
                  {apiKey.lastUsed}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleKeyVisibility(apiKey.id)}
                className="gap-2 bg-transparent"
              >
                {visibleKeys.includes(apiKey.id) ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
                {visibleKeys.includes(apiKey.id) ? t("close") : t("open")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 bg-transparent"
              >
                <Copy size={16} />
                {t("copyKey")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-destructive hover:text-destructive bg-transparent ml-auto"
              >
                <Trash2 size={16} />
                {t("revoke")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
