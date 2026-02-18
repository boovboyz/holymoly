"use client";

import type { ScheduleType, Agent } from "@/lib/types";

import { useState } from "react";
import { X, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getCurrentUser } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface AgentEditModalProps {
  agent: Agent;
  onClose: () => void;
  onSave: (agent: Agent) => void;
}

export function AgentEditModal({
  agent,
  onClose,
  onSave,
}: AgentEditModalProps) {
  const { t, tGroup } = useTranslation();
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    agent.scheduleType || "daily"
  );
  const [expandSchedule, setExpandSchedule] = useState<boolean>(false);
  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  const [selectedGroups, setSelectedGroups] = useState<string[]>(
    agent.groups || []
  );

  const handleGroupToggle = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const cfg = (agent.scheduleConfig ?? {}) as NonNullable<
    Agent["scheduleConfig"]
  >;

  const [formData, setFormData] = useState({
    name: agent.name,
    description: agent.description,
    query: agent.query,
    // interval
    intervalValue: (cfg.intervalValue as string) || "6",
    intervalUnit: (cfg.intervalUnit as "minutes" | "hours") || "hours",
    // daily
    dailyTimes:
      (cfg.dailyTimes as string[]) || (agent.time ? [agent.time] : ["09:00"]),
    // weekly
    weeklyDays: (cfg.weeklyDays as string[]) || ["monday"],
    weeklyTime: (cfg.weeklyTime as string) || agent.time || "09:00",
    weeklyFrequency: (cfg.weeklyFrequency as string) || "1",
    // monthly
    monthlyType: (cfg.monthlyType as "date" | "day") || "date",
    monthlyDate: (cfg.monthlyDate as string) || "1",
    monthlyWeek: (cfg.monthlyWeek as any) || "first",
    monthlyDay: (cfg.monthlyDay as string) || "monday",
    monthlyTime: (cfg.monthlyTime as string) || agent.time || "09:00",
    monthlyFrequency: (cfg.monthlyFrequency as string) || "1",
    // monitoring & alerts
    monitoring:
      typeof agent.monitoring === "boolean" ? agent.monitoring : false,
    monitoringMetrics: agent.monitoringMetrics || "",
    monitoringAnomalies: agent.monitoringAnomalies || "",
    alerting: typeof agent.alerting === "boolean" ? agent.alerting : false,
    deliveryChannels: agent.deliveryChannels || [],
    alertEmails: agent.alertEmails || [""],
    schedulePreview: agent.schedule || "",
  });

  const weekDays = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const addDailyTime = () =>
    setFormData((s) => ({ ...s, dailyTimes: [...s.dailyTimes, "12:00"] }));
  const removeDailyTime = (index: number) =>
    setFormData((s) => ({
      ...s,
      dailyTimes: s.dailyTimes.filter((_, i) => i !== index),
    }));
  const updateDailyTime = (index: number, value: string) =>
    setFormData((s) => {
      const copy = [...s.dailyTimes];
      copy[index] = value;
      return { ...s, dailyTimes: copy };
    });

  const toggleWeeklyDay = (day: string) => {
    setFormData((s) => ({
      ...s,
      weeklyDays: s.weeklyDays.includes(day)
        ? s.weeklyDays.filter((d) => d !== day)
        : [...s.weeklyDays, day],
    }));
  };

  const getScheduleDescription = () => {
    switch (scheduleType) {
      case "interval":
        return `Every ${formData.intervalValue} ${formData.intervalUnit}`;
      case "daily":
        if (formData.dailyTimes.length === 1)
          return `Daily at ${formData.dailyTimes[0]}`;
        return `Daily at ${formData.dailyTimes.join(", ")}`;
      case "weekly": {
        const dayNames = formData.weeklyDays
          .map((d) => d.charAt(0).toUpperCase() + d.slice(1))
          .join(", ");
        const freq =
          formData.weeklyFrequency === "1"
            ? ""
            : `every ${formData.weeklyFrequency} weeks on `;
        return `${freq}${dayNames} at ${formData.weeklyTime}`;
      }
      case "monthly": {
        const monthFreq =
          formData.monthlyFrequency === "1"
            ? "Monthly"
            : `Every ${formData.monthlyFrequency} months`;
        if (formData.monthlyType === "date") {
          const d = formData.monthlyDate;
          const suffix =
            d === "1" ? "st" : d === "2" ? "nd" : d === "3" ? "rd" : "th";
          return `${monthFreq} on the ${d}${suffix} at ${formData.monthlyTime}`;
        }
        const dayName =
          formData.monthlyDay.charAt(0).toUpperCase() +
          formData.monthlyDay.slice(1);
        return `${monthFreq} on the ${formData.monthlyWeek} ${dayName} at ${formData.monthlyTime}`;
      }
      default:
        return agent.schedule || "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const scheduleStr = getScheduleDescription();
    const updatedAgent: Agent = {
      ...agent,
      name: formData.name,
      description: formData.description,
      query: formData.query,
      schedule: scheduleStr,
      scheduleType,
      time:
        scheduleType === "interval"
          ? undefined
          : scheduleType === "daily"
          ? formData.dailyTimes[0]
          : scheduleType === "weekly"
          ? formData.weeklyTime
          : formData.monthlyTime,
      scheduleConfig: {
        type: scheduleType,
        intervalValue: formData.intervalValue,
        intervalUnit: formData.intervalUnit,
        dailyTimes: formData.dailyTimes,
        weeklyDays: formData.weeklyDays,
        weeklyTime: formData.weeklyTime,
        weeklyFrequency: formData.weeklyFrequency,
        monthlyType: formData.monthlyType as any,
        monthlyDate: formData.monthlyDate,
        monthlyWeek: formData.monthlyWeek as any,
        monthlyDay: formData.monthlyDay,
        monthlyTime: formData.monthlyTime,
        monthlyFrequency: formData.monthlyFrequency,
      },
      monitoring: formData.monitoring,
      monitoringMetrics: formData.monitoringMetrics,
      monitoringAnomalies: formData.monitoringAnomalies,
      alerting: formData.alerting,
      deliveryChannels: formData.deliveryChannels,
      alertEmails: formData.alertEmails.filter((e) => e.trim() !== ""),
      groups: selectedGroups,
    };
    onSave(updatedAgent);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-4xl p-4 my-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            {t("editAgent")}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-background rounded transition-colors"
          >
            <X size={20} className="text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="name"
                className="text-sm font-medium text-foreground"
              >
                {t("agentName")}
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder={t("enterAgentName")}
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
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder={t("enterAgentDescription")}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label
              htmlFor="query"
              className="text-sm font-medium text-foreground"
            >
              {t("query")}
            </Label>
            <Textarea
              id="query"
              value={formData.query}
              onChange={(e) =>
                setFormData({ ...formData, query: e.target.value })
              }
              placeholder={t("enterQuery")}
              className="mt-1 resize-none"
              rows={2}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-foreground">
                {t("schedule")}
              </Label>
            </div>

            <div className="p-3 rounded-lg bg-muted/50 border border-border flex justify-between">
              <p className="text-sm font-medium text-foreground mt-1">
                {getScheduleDescription()}
              </p>
              <button
                type="button"
                onClick={() => setExpandSchedule(!expandSchedule)}
                className="text-xs px-3 py-1 rounded-lg bg-background border border-input text-foreground hover:bg-muted transition-colors"
              >
                {expandSchedule ? t("collapse") : t("modifySchedule")}
              </button>
            </div>

            {expandSchedule && (
              <div className="space-y-4 pt-2 border-t border-border">
                <Label className="text-sm font-medium text-foreground">
                  {t("scheduleType")}
                </Label>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setScheduleType("interval")}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      scheduleType === "interval"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background border border-input text-foreground hover:bg-muted"
                    }`}
                  >
                    {t("interval")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleType("daily")}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      scheduleType === "daily"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background border border-input text-foreground hover:bg-muted"
                    }`}
                  >
                    {t("daily")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleType("weekly")}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      scheduleType === "weekly"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background border border-input text-foreground hover:bg-muted"
                    }`}
                  >
                    {t("weekly")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleType("monthly")}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      scheduleType === "monthly"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background border border-input text-foreground hover:bg-muted"
                    }`}
                  >
                    {t("monthly")}
                  </button>
                </div>

                {scheduleType === "interval" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("every")}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={
                          scheduleType === "interval"
                            ? formData.intervalUnit === "minutes"
                              ? 1440
                              : 168
                            : 168
                        }
                        value={formData.intervalValue}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            intervalValue: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("unit")}
                      </label>
                      <select
                        value={formData.intervalUnit}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            intervalUnit: e.target.value as any,
                          }))
                        }
                        className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="minutes">{t("minutes")}</option>
                        <option value="hours">{t("hours")}</option>
                      </select>
                    </div>
                  </div>
                )}

                {scheduleType === "daily" && (
                  <div className="space-y-2">
                    <label className="block text-xs text-muted-foreground">
                      {t("runTimes")}
                    </label>
                    {formData.dailyTimes.map((time, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="time"
                          value={time}
                          onChange={(e) =>
                            updateDailyTime(index, e.target.value)
                          }
                          className="flex-1 px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {formData.dailyTimes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDailyTime(index)}
                            className="px-3 py-2 rounded-lg bg-background border border-input text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addDailyTime}
                      className="w-full px-4 py-2 rounded-lg bg-background border border-dashed border-input text-muted-foreground hover:text-foreground hover:border-foreground transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={16} />
                      {t("addAnotherTime")}
                    </button>
                  </div>
                )}

                {scheduleType === "weekly" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("frequency")}
                      </label>
                      <select
                        value={formData.weeklyFrequency}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            weeklyFrequency: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="1">{t("everyWeek")}</option>
                        <option value="2">{t("everyTwoWeeks")}</option>
                        <option value="3">{t("everyThreeWeeks")}</option>
                        <option value="4">{t("everyFourWeeks")}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("selectDays")}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {weekDays.map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleWeeklyDay(day)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                              formData.weeklyDays.includes(day)
                                ? "bg-primary text-primary-foreground"
                                : "bg-background border border-input text-foreground hover:bg-muted"
                            }`}
                          >
                            {day.charAt(0).toUpperCase() + day.slice(1, 3)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("time")}
                      </label>
                      <input
                        type="time"
                        value={formData.weeklyTime}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            weeklyTime: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}

                {scheduleType === "monthly" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("frequency")}
                      </label>
                      <select
                        value={formData.monthlyFrequency}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            monthlyFrequency: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="1">{t("everyMonth")}</option>
                        <option value="2">{t("everyTwoMonths")}</option>
                        <option value="3">
                          {t("everyThreeMonthsQuarterly")}
                        </option>
                        <option value="6">{t("everySixMonths")}</option>
                        <option value="12">
                          {t("everyTwelveMonthsAnnually")}
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">
                        {t("runOn")}
                      </label>
                      <div className="flex gap-2 mb-3">
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((s) => ({ ...s, monthlyType: "date" }))
                          }
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            formData.monthlyType === "date"
                              ? "bg-primary text-primary-foreground"
                              : "bg-background border border-input text-foreground hover:bg-muted"
                          }`}
                        >
                          {t("specificDate")}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((s) => ({ ...s, monthlyType: "day" }))
                          }
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            formData.monthlyType === "day"
                              ? "bg-primary text-primary-foreground"
                              : "bg-background border border-input text-foreground hover:bg-muted"
                          }`}
                        >
                          {t("dayOfWeek")}
                        </button>
                      </div>

                      {formData.monthlyType === "date" ? (
                        <select
                          value={formData.monthlyDate}
                          onChange={(e) =>
                            setFormData((s) => ({
                              ...s,
                              monthlyDate: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {Array.from({ length: 31 }, (_, i) => i + 1).map(
                            (date) => (
                              <option key={date} value={date.toString()}>
                                {t("day")} {date}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={formData.monthlyWeek}
                            onChange={(e) =>
                              setFormData((s) => ({
                                ...s,
                                monthlyWeek: e.target.value,
                              }))
                            }
                            className="px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <option value="first">{t("first")}</option>
                            <option value="second">{t("second")}</option>
                            <option value="third">{t("third")}</option>
                            <option value="fourth">{t("fourth")}</option>
                            <option value="last">{t("last")}</option>
                          </select>
                          <select
                            value={formData.monthlyDay}
                            onChange={(e) =>
                              setFormData((s) => ({
                                ...s,
                                monthlyDay: e.target.value,
                              }))
                            }
                            className="px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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
                        {t("time")}
                      </label>
                      <input
                        type="time"
                        value={formData.monthlyTime}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            monthlyTime: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-3">
              <Label className="text-sm font-medium text-foreground mb-3 block">
                {t("monitoringAlerts")}
              </Label>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.monitoring}
                    onChange={(e) =>
                      setFormData((s) => ({
                        ...s,
                        monitoring: e.target.checked,
                      }))
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm">{t("enableMonitoring")}</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.alerting}
                    onChange={(e) =>
                      setFormData((s) => ({ ...s, alerting: e.target.checked }))
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm">{t("enableAlerts")}</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t("monitoring")}
                  </Label>
                  <Input
                    value={formData.monitoringMetrics}
                    onChange={(e) =>
                      setFormData((s) => ({
                        ...s,
                        monitoringMetrics: e.target.value,
                      }))
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t("alertCriteria")}
                  </Label>
                  <Input
                    value={formData.monitoringAnomalies}
                    onChange={(e) =>
                      setFormData((s) => ({
                        ...s,
                        monitoringAnomalies: e.target.value,
                      }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <Label className="text-xs text-muted-foreground mb-2 block">
                    {t("reportDelivery")}
                  </Label>
                  <div className="flex">
                    <label className="flex items-center gap-3 p-1 rounded cursor-pointer hover:bg-background/50">
                      <input
                        type="checkbox"
                        checked={formData.deliveryChannels.includes("email")}
                        onChange={(e) =>
                          setFormData((s) => ({
                            ...s,
                            deliveryChannels: e.target.checked ? ["email"] : [],
                          }))
                        }
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm text-foreground capitalize">
                        {t("email")}
                      </span>
                    </label>
                  </div>
                  {formData.deliveryChannels.includes("email") && (
                    <div className="space-y-2 mt-2">
                      <Label className="block text-xs text-muted-foreground mb-1">
                        {t("recipientEmails")}
                      </Label>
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
                              {t("remove")}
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
                        {t("addEmail")}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Group selection */}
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
