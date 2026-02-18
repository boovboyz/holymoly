"use client";

import type { Dashboard } from "@/lib/types";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getCurrentUser } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface DashboardEditModalProps {
  dashboard: Dashboard;
  onClose: () => void;
  onSave: (dashboard: Dashboard) => void;
}

export function DashboardEditModal({
  dashboard,
  onClose,
  onSave,
}: DashboardEditModalProps) {
  const { t, tGroup } = useTranslation();
  const [formData, setFormData] = useState({
    name: dashboard.name,
    description: dashboard.description,
  });
  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  const [selectedGroups, setSelectedGroups] = useState<string[]>(
    dashboard.groups || []
  );

  const handleGroupToggle = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...dashboard,
      ...formData,
      updatedAt: new Date().toISOString(),
      groups: selectedGroups,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            {t("editDashboard")}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-background rounded transition-colors"
          >
            <X size={20} className="text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label
              htmlFor="name"
              className="text-sm font-medium text-foreground"
            >
              {t("dashboardName")}
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder={t("dashboardName")}
              className="mt-1"
            />
          </div>

          <div>
            <Label
              htmlFor="description"
              className="text-sm font-medium text-foreground"
            >
              {t("description")}
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder={t("description")}
              className="mt-1 resize-none"
              rows={3}
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2">
              {t("groups")}
            </Label>
            <div className="flex flex-wrap gap-2">
              {userGroups.map((group) => (
                <button
                  type="button"
                  key={group}
                  className={`px-3 py-1 rounded border text-xs ${
                    selectedGroups.includes(group)
                      ? "bg-blue-600 text-white border-blue-700"
                      : "bg-muted text-foreground border-border"
                  }`}
                  onClick={() => handleGroupToggle(group)}
                >
                  {tGroup(group)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {t("saveChanges")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
