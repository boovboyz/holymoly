"use client";

import type { Widget } from "@/lib/types";

import { useState } from "react";
import { X, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VersionHistoryModal } from "@/components/version-management/version-history-modal";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface WidgetEditModalProps {
  widget: Widget;
  onClose: () => void;
  onSave: (widget: Widget) => void;
}

export function WidgetEditModal({
  widget,
  onClose,
  onSave,
}: WidgetEditModalProps) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: widget.title,
    chartType: widget.chartType,
  });
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...widget,
      ...formData,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            {t("editWidget")}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setShowVersionHistory(true)}
              className="p-1 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
              title={t("versionHistory")}
            >
              <History size={20} />
            </button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-background rounded transition-colors"
            >
              <X size={20} className="text-foreground" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label
              htmlFor="title"
              className="text-sm font-medium text-foreground"
            >
              {t("widgetTitle")}
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder={t("widgetTitle")}
              className="mt-1"
            />
          </div>

          <div>
            <Label
              htmlFor="chartType"
              className="text-sm font-medium text-foreground"
            >
              {t("chartType")}
            </Label>
            <Select
              value={formData.chartType}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  chartType: value as "bar" | "line" | "pie",
                })
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bar">{t("barChart")}</SelectItem>
                <SelectItem value="line">{t("lineChart")}</SelectItem>
                <SelectItem value="pie">{t("pieChart")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground">
              {t("originalQuery")}
            </Label>
            <div className="mt-1 p-3 bg-background rounded text-sm text-muted-foreground">
              {widget.userQuery}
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

        <VersionHistoryModal
          isOpen={showVersionHistory}
          onClose={() => setShowVersionHistory(false)}
          entityId={widget.id}
          entityType="widget"
          entityName={widget.title}
          onRestore={(version) => {
            onSave(version.data);
            setShowVersionHistory(false);
          }}
        />
      </div>
    </div>
  );
}
