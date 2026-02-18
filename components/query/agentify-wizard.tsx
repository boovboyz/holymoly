"use client";

import { useState } from "react";
import { X, ChevronRight, ChevronLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MonitoringChat } from "./monitoring-chat";
import { getCurrentUser } from "@/lib/utils";
import { useQueryStore } from "@/lib/store/query-store";

interface AgentifyWizardProps {
  userQuery: string;
  onClose: () => void;
  chartData?: any;
  sources: {
    dataSources: { name: string; type: string; description: string }[];
    knowledgeItems: { name: string; description: string }[];
  };
}

export function AgentifyWizard({
  userQuery,
  onClose,
  chartData,
  sources,
}: AgentifyWizardProps) {
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    features: ["scheduling"] as ("scheduling" | "monitoring")[],
    scheduleType: "interval" as "interval" | "daily" | "weekly" | "monthly",
    intervalValue: "6",
    intervalUnit: "hours" as "minutes" | "hours",
    dailyTimes: ["09:00"],
    weeklyDays: ["monday"],
    weeklyTime: "09:00",
    weeklyFrequency: "1",
    monthlyType: "date" as "date" | "day",
    monthlyDate: "1",
    monthlyWeek: "first" as "first" | "second" | "third" | "fourth" | "last",
    monthlyDay: "monday",
    monthlyTime: "09:00",
    monthlyFrequency: "1",
    monitoringMetrics: "",
    monitoringAnomalies: "",
    deliveryChannels: ["email"] as string[],
    alertEmails: [""] as string[],
  });

  const { addAgent, agents } = useQueryStore();

  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);

  const handleGroupToggle = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFeatureToggle = (feature: "scheduling" | "monitoring") => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature],
    }));
  };

  const handleChannelToggle = (channel: string) => {
    setFormData((prev) => ({
      ...prev,
      deliveryChannels: prev.deliveryChannels.includes(channel)
        ? prev.deliveryChannels.filter((c) => c !== channel)
        : [...prev.deliveryChannels, channel],
    }));
  };

  const handleMetricsDefine = (metrics: string, anomalies: string) => {
    setFormData((prev) => ({
      ...prev,
      monitoringMetrics: metrics,
      monitoringAnomalies: anomalies,
    }));
  };

  const addDailyTime = () => {
    setFormData((prev) => ({
      ...prev,
      dailyTimes: [...prev.dailyTimes, "12:00"],
    }));
  };

  const removeDailyTime = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      dailyTimes: prev.dailyTimes.filter((_, i) => i !== index),
    }));
  };

  const updateDailyTime = (index: number, value: string) => {
    setFormData((prev) => {
      const newTimes = [...prev.dailyTimes];
      newTimes[index] = value;
      return { ...prev, dailyTimes: newTimes };
    });
  };

  const toggleWeeklyDay = (day: string) => {
    setFormData((prev) => ({
      ...prev,
      weeklyDays: prev.weeklyDays.includes(day)
        ? prev.weeklyDays.filter((d) => d !== day)
        : [...prev.weeklyDays, day],
    }));
  };

  const getScheduleDescription = () => {
    switch (formData.scheduleType) {
      case "interval":
        return `Every ${formData.intervalValue} ${formData.intervalUnit}`;
      case "daily":
        if (formData.dailyTimes.length === 1) {
          return `Daily at ${formData.dailyTimes[0]}`;
        }
        return `Daily at ${formData.dailyTimes.join(", ")}`;
      case "weekly":
        const dayNames = formData.weeklyDays
          .map((d) => d.charAt(0).toUpperCase() + d.slice(1))
          .join(", ");
        const freq =
          formData.weeklyFrequency === "1"
            ? ""
            : `every ${formData.weeklyFrequency} weeks on `;
        return `${freq ? "Run " : ""}${freq}${dayNames} at ${formData.weeklyTime
          }`;
      case "monthly":
        const monthFreq =
          formData.monthlyFrequency === "1"
            ? "Monthly"
            : `Every ${formData.monthlyFrequency} months`;
        if (formData.monthlyType === "date") {
          const dateSuffix =
            formData.monthlyDate === "1"
              ? "st"
              : formData.monthlyDate === "2"
                ? "nd"
                : formData.monthlyDate === "3"
                  ? "rd"
                  : "th";
          return `${monthFreq} on the ${formData.monthlyDate}${dateSuffix} at ${formData.monthlyTime}`;
        } else {
          const dayName =
            formData.monthlyDay.charAt(0).toUpperCase() +
            formData.monthlyDay.slice(1);
          return `${monthFreq} on the ${formData.monthlyWeek} ${dayName} at ${formData.monthlyTime}`;
        }
      default:
        return "";
    }
  };

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      alert("Please enter an agent name");
      return;
    }

    const newAgent = {
      id: Math.max(...agents.map((a) => a.id), 0) + 1,
      name: formData.name,
      description: formData.description,
      query: userQuery,
      schedule: getScheduleDescription(),
      scheduleConfig: {
        type: formData.scheduleType,
        intervalValue: formData.intervalValue,
        intervalUnit: formData.intervalUnit,
        dailyTimes: formData.dailyTimes,
        weeklyDays: formData.weeklyDays,
        weeklyTime: formData.weeklyTime,
        weeklyFrequency: formData.weeklyFrequency,
        monthlyType: formData.monthlyType,
        monthlyDate: formData.monthlyDate,
        monthlyWeek: formData.monthlyWeek,
        monthlyDay: formData.monthlyDay,
        monthlyTime: formData.monthlyTime,
        monthlyFrequency: formData.monthlyFrequency,
      },
      monitoring: formData.features.includes("monitoring"),
      monitoringMetrics: formData.monitoringMetrics,
      monitoringAnomalies: formData.monitoringAnomalies,
      alerting: formData.features.includes("monitoring"),
      alertThreshold: "default",
      deliveryChannels: formData.deliveryChannels,
      alertEmails: formData.alertEmails.filter((e) => e.trim() !== ""),
      status: "active" as const,
      lastRun: "Just now",
      nextRun: "Scheduled",
      groups: selectedGroups,
      sources,
    };

    // Save to Zustand for immediate UI update
    addAgent(newAgent);

    // Persist to backend API and start scheduling
    try {
      await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAgent),
      });
    } catch (err) {
      console.error("Failed to persist agent to backend:", err);
    }

    onClose();

  };

  const weekDays = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Create Agent from Query
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-background rounded"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-border"
                }`}
            />
          ))}
        </div>

        {/* Agent details */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Name & Describe
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your query will be executed automatically based on the schedule
                and settings you choose.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Agent Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Daily Sales Report"
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="What will this agent do? (optional)"
                rows={3}
                className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm font-medium text-foreground mb-2">
                Your Query:
              </p>
              <p className="text-sm text-muted-foreground italic">
                "{userQuery}"
              </p>
            </div>
          </div>
        )}

        {/* Feature selection */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Configure Features
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Choose which features to enable for this agent. You can always
                adjust these later.
              </p>
            </div>

            <div className="space-y-3">
              <label
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-border hover:bg-background cursor-pointer transition-colors"
                style={{
                  borderColor: formData.features.includes("scheduling")
                    ? "var(--color-primary)"
                    : undefined,
                }}
              >
                <input
                  type="checkbox"
                  checked={formData.features.includes("scheduling")}
                  onChange={() => handleFeatureToggle("scheduling")}
                  className="w-4 h-4 rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Scheduling</p>
                  <p className="text-sm text-muted-foreground">
                    Run this agent on a recurring schedule
                  </p>
                </div>
              </label>

              <label
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-border hover:bg-background cursor-pointer transition-colors"
                style={{
                  borderColor: formData.features.includes("monitoring")
                    ? "var(--color-primary)"
                    : undefined,
                }}
              >
                <input
                  type="checkbox"
                  checked={formData.features.includes("monitoring")}
                  onChange={() => handleFeatureToggle("monitoring")}
                  className="w-4 h-4 rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    Monitoring & Anomaly Detection
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Track metrics, detect anomalies, and get alerted
                  </p>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Scheduling and Monitoring Configuration */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Configure Settings
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Set up your chosen features.
              </p>
            </div>

            {formData.features.includes("scheduling") && (
              <div className="space-y-4 p-4 rounded-lg border border-border bg-background">
                <h4 className="font-medium text-foreground">Scheduling</h4>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Schedule Type
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, scheduleType: "interval" })
                      }
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${formData.scheduleType === "interval"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-input text-foreground hover:bg-muted"
                        }`}
                    >
                      Interval
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, scheduleType: "daily" })
                      }
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${formData.scheduleType === "daily"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-input text-foreground hover:bg-muted"
                        }`}
                    >
                      Daily
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, scheduleType: "weekly" })
                      }
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${formData.scheduleType === "weekly"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-input text-foreground hover:bg-muted"
                        }`}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, scheduleType: "monthly" })
                      }
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${formData.scheduleType === "monthly"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-input text-foreground hover:bg-muted"
                        }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                {formData.scheduleType === "interval" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Every
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={
                          formData.intervalUnit === "minutes" ? "1440" : "168"
                        }
                        value={formData.intervalValue}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            intervalValue: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Unit
                      </label>
                      <select
                        value={formData.intervalUnit}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            intervalUnit: e.target.value as "minutes" | "hours",
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="minutes">Minutes</option>
                        <option value="hours">Hours</option>
                      </select>
                    </div>
                  </div>
                )}

                {formData.scheduleType === "daily" && (
                  <div className="space-y-2">
                    <label className="block text-xs text-muted-foreground">
                      Run Times
                    </label>
                    {formData.dailyTimes.map((time, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="time"
                          value={time}
                          onChange={(e) =>
                            updateDailyTime(index, e.target.value)
                          }
                          className="flex-1 px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {formData.dailyTimes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDailyTime(index)}
                            className="px-3 py-2 rounded-lg bg-card border border-input text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addDailyTime}
                      className="w-full px-4 py-2 rounded-lg bg-card border border-dashed border-input text-muted-foreground hover:text-foreground hover:border-foreground transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={16} />
                      Add Another Time
                    </button>
                  </div>
                )}

                {formData.scheduleType === "weekly" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Frequency
                      </label>
                      <select
                        value={formData.weeklyFrequency}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            weeklyFrequency: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="1">Every week</option>
                        <option value="2">Every 2 weeks</option>
                        <option value="3">Every 3 weeks</option>
                        <option value="4">Every 4 weeks</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Select Days
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {weekDays.map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleWeeklyDay(day)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${formData.weeklyDays.includes(day)
                              ? "bg-primary text-primary-foreground"
                              : "bg-card border border-input text-foreground hover:bg-muted"
                              }`}
                          >
                            {day.charAt(0).toUpperCase() + day.slice(1, 3)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Time
                      </label>
                      <input
                        type="time"
                        value={formData.weeklyTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            weeklyTime: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}

                {formData.scheduleType === "monthly" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Frequency
                      </label>
                      <select
                        value={formData.monthlyFrequency}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            monthlyFrequency: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="1">Every month</option>
                        <option value="2">Every 2 months</option>
                        <option value="3">Every 3 months (Quarterly)</option>
                        <option value="6">Every 6 months</option>
                        <option value="12">Every 12 months (Annually)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Run On
                      </label>
                      <div className="flex gap-2 mb-3">
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, monthlyType: "date" })
                          }
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${formData.monthlyType === "date"
                            ? "bg-primary text-primary-foreground"
                            : "bg-card border border-input text-foreground hover:bg-muted"
                            }`}
                        >
                          Specific Date
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, monthlyType: "day" })
                          }
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${formData.monthlyType === "day"
                            ? "bg-primary text-primary-foreground"
                            : "bg-card border border-input text-foreground hover:bg-muted"
                            }`}
                        >
                          Day of Week
                        </button>
                      </div>

                      {formData.monthlyType === "date" ? (
                        <select
                          value={formData.monthlyDate}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              monthlyDate: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {Array.from({ length: 31 }, (_, i) => i + 1).map(
                            (date) => (
                              <option key={date} value={date.toString()}>
                                Day {date}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={formData.monthlyWeek}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                monthlyWeek: e.target.value as any,
                              })
                            }
                            className="px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <option value="first">First</option>
                            <option value="second">Second</option>
                            <option value="third">Third</option>
                            <option value="fourth">Fourth</option>
                            <option value="last">Last</option>
                          </select>
                          <select
                            value={formData.monthlyDay}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                monthlyDay: e.target.value,
                              })
                            }
                            className="px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            {weekDays.map((day) => (
                              <option key={day} value={day}>
                                {day.charAt(0).toUpperCase() + day.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        Time
                      </label>
                      <input
                        type="time"
                        value={formData.monthlyTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            monthlyTime: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-card border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <p className="text-sm text-muted-foreground">
                    Schedule Preview:
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {getScheduleDescription()}
                  </p>
                </div>
              </div>
            )}

            {formData.features.includes("monitoring") && (
              <div className="space-y-4 p-4 rounded-lg border border-border bg-background">
                <h4 className="font-medium text-foreground mb-4">
                  Monitoring & Anomaly Detection
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Define what metrics to track and anomalies to detect using
                  natural language:
                </p>
                <MonitoringChat onDefineMetrics={handleMetricsDefine} />
              </div>
            )}

            {formData.features.length === 0 && (
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-sm text-yellow-700">
                  Please select at least one feature to continue
                </p>
              </div>
            )}
          </div>
        )}

        {/* Delivery Configuration */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Delivery
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Setup report delivery.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-border bg-background space-y-3">
              <h4 className="font-medium text-foreground">Report Delivery</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Reports will be sent via email.
              </p>
              <div className="space-y-2 mt-2">
                <label className="block text-xs text-muted-foreground mb-1">
                  Recipient Emails
                </label>
                {formData.alertEmails.map((email, idx) => (
                  <div key={idx} className="flex gap-2 mb-1">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        const updated = [...formData.alertEmails];
                        updated[idx] = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          alertEmails: updated,
                        }));
                      }}
                      placeholder="user@company.com"
                      className="flex-1 px-3 py-2 rounded border border-input text-foreground bg-background"
                    />
                    {formData.alertEmails.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            alertEmails: prev.alertEmails.filter(
                              (_, i) => i !== idx
                            ),
                          }));
                        }}
                        className="px-2 py-1 rounded bg-destructive text-white text-xs"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      alertEmails: [...prev.alertEmails, ""],
                    }))
                  }
                  className="px-3 py-1 rounded bg-primary text-white text-xs"
                >
                  Add Email
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            Groups
          </label>
          <div className="flex flex-wrap gap-2">
            {userGroups.map((group) => (
              <button
                type="button"
                key={group}
                className={`px-3 py-1 rounded border text-xs ${selectedGroups.includes(group)
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-muted text-foreground border-border"
                  }`}
                onClick={() => handleGroupToggle(group)}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-8 mt-8 border-t border-border">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={step === 1}
            className="gap-2 bg-transparent"
          >
            <ChevronLeft size={16} />
            Previous
          </Button>

          {step < 4 ? (
            <Button
              onClick={handleNext}
              disabled={false}
              className="flex-1 gap-2 bg-primary hover:bg-primary/90"
            >
              Next
              <ChevronRight size={16} />
            </Button>
          ) : (
            <Button
              onClick={handleCreate}
              className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
              disabled={!formData.name.trim()}
            >
              Create Agent
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
