"use client";

import { useState } from "react";
import {
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  CheckCircle,
} from "lucide-react";

interface MonitoringChatProps {
  onDefineMetrics: (metrics: string, anomalies: string) => void;
}

interface MonitoringRule {
  id: string;
  metric: string;
  condition: "drops_below" | "exceeds" | "changes_by" | "is_zero";
  threshold: string;
  severity: "warning" | "critical";
}

const PRESET_RULES: {
  label: string;
  metric: string;
  condition: MonitoringRule["condition"];
  threshold: string;
  icon: typeof TrendingDown;
}[] = [
    {
      label: "Sudden drop > 20%",
      metric: "Result count",
      condition: "changes_by",
      threshold: "-20",
      icon: TrendingDown,
    },
    {
      label: "Spike > 50%",
      metric: "Result count",
      condition: "changes_by",
      threshold: "50",
      icon: TrendingUp,
    },
    {
      label: "Zero results",
      metric: "Row count",
      condition: "is_zero",
      threshold: "0",
      icon: AlertTriangle,
    },
    {
      label: "Value exceeds limit",
      metric: "Max value",
      condition: "exceeds",
      threshold: "1000000",
      icon: TrendingUp,
    },
  ];

const CONDITION_LABELS: Record<MonitoringRule["condition"], string> = {
  drops_below: "drops below",
  exceeds: "exceeds",
  changes_by: "changes by more than",
  is_zero: "equals zero",
};

export function MonitoringChat({ onDefineMetrics }: MonitoringChatProps) {
  const [rules, setRules] = useState<MonitoringRule[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const addPresetRule = (preset: (typeof PRESET_RULES)[number]) => {
    const newRule: MonitoringRule = {
      id: Date.now().toString(),
      metric: preset.metric,
      condition: preset.condition,
      threshold: preset.threshold,
      severity: "warning",
    };
    setRules((prev) => [...prev, newRule]);
  };

  const addCustomRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        metric: "",
        condition: "exceeds",
        threshold: "",
        severity: "warning",
      },
    ]);
  };

  const updateRule = (
    id: string,
    field: keyof MonitoringRule,
    value: string
  ) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const removeRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSave = () => {
    const metricsStr = rules.map((r) => r.metric).join(", ");
    const anomaliesStr = rules
      .map(
        (r) =>
          `${r.metric} ${CONDITION_LABELS[r.condition]} ${r.threshold}${r.condition === "changes_by" ? "%" : ""} [${r.severity}]`
      )
      .join("; ");
    onDefineMetrics(metricsStr, anomaliesStr);
    setIsComplete(true);
  };

  if (isComplete) {
    return (
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 text-green-600 mb-3">
          <CheckCircle size={18} />
          <span className="font-medium text-sm">
            Monitoring configured — {rules.length} rule
            {rules.length !== 1 ? "s" : ""} active
          </span>
        </div>
        <div className="space-y-1">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="text-xs text-muted-foreground flex items-center gap-2"
            >
              <span
                className={`w-2 h-2 rounded-full ${rule.severity === "critical" ? "bg-red-500" : "bg-yellow-500"}`}
              />
              <span>
                {rule.metric} {CONDITION_LABELS[rule.condition]}{" "}
                {rule.condition !== "is_zero" && (
                  <>
                    {rule.threshold}
                    {rule.condition === "changes_by" ? "%" : ""}
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Quick presets */}
      <div className="p-4 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
          Quick Add
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_RULES.map((preset, idx) => {
            const Icon = preset.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => addPresetRule(preset)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                <Icon size={12} className="text-primary" />
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rules list */}
      <div className="p-4 space-y-3 max-h-60 overflow-y-auto">
        {rules.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Add monitoring rules using the presets above or create a custom rule
          </p>
        ) : (
          rules.map((rule) => (
            <div
              key={rule.id}
              className="flex items-center gap-2 p-3 rounded-lg border border-border bg-background"
            >
              <input
                type="text"
                value={rule.metric}
                onChange={(e) => updateRule(rule.id, "metric", e.target.value)}
                placeholder="Metric name"
                className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-input bg-card text-foreground"
              />
              <select
                value={rule.condition}
                onChange={(e) =>
                  updateRule(rule.id, "condition", e.target.value)
                }
                className="px-2 py-1 text-xs rounded border border-input bg-card text-foreground"
              >
                <option value="drops_below">drops below</option>
                <option value="exceeds">exceeds</option>
                <option value="changes_by">changes by %</option>
                <option value="is_zero">equals zero</option>
              </select>
              {rule.condition !== "is_zero" && (
                <input
                  type="text"
                  value={rule.threshold}
                  onChange={(e) =>
                    updateRule(rule.id, "threshold", e.target.value)
                  }
                  placeholder="Value"
                  className="w-20 px-2 py-1 text-xs rounded border border-input bg-card text-foreground"
                />
              )}
              <select
                value={rule.severity}
                onChange={(e) =>
                  updateRule(rule.id, "severity", e.target.value)
                }
                className={`px-2 py-1 text-xs rounded border ${rule.severity === "critical"
                    ? "border-red-500/50 text-red-500 bg-red-500/10"
                    : "border-yellow-500/50 text-yellow-600 bg-yellow-500/10"
                  }`}
              >
                <option value="warning">⚠ Warning</option>
                <option value="critical">🔴 Critical</option>
              </select>
              <button
                type="button"
                onClick={() => removeRule(rule.id)}
                className="p-1 text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-border flex items-center justify-between">
        <button
          type="button"
          onClick={addCustomRule}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-primary hover:bg-primary/10 transition-colors"
        >
          <Plus size={14} />
          Custom Rule
        </button>
        {rules.length > 0 && (
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium transition-colors"
          >
            <CheckCircle size={14} />
            Save {rules.length} Rule{rules.length !== 1 ? "s" : ""}
          </button>
        )}
      </div>
    </div>
  );
}
