"use client";

import type { Agent } from "@/lib/types";

import { useState } from "react";
import { Clock, Play, Pause, Trash2, Edit, History, Mail, Zap, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AgentOutputLogModal } from "./agent-output-log-modal";
import { AgentEditModal } from "./agent-edit-modal";
import { VersionHistoryModal } from "@/components/version-management/version-history-modal";
import { getCurrentUser } from "@/lib/utils";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface AgentListProps {
  agents: Agent[];
  onToggle: (id: number) => void;
}

export function AgentList({ agents, onToggle }: AgentListProps) {
  const { t, tGroup, tAgent, tSchedule, tTime } = useTranslation();
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [versionHistoryAgent, setVersionHistoryAgent] = useState<Agent | null>(
    null
  );
  const [outputLogAgent, setOutputLogAgent] = useState<Agent | null>(null);
  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const { updateAgent, deleteAgent } = useQueryStore();
  const [runningAgentId, setRunningAgentId] = useState<number | null>(null);
  const [runResult, setRunResult] = useState<{ agentId: number; status: "success" | "failed"; message: string } | null>(null);

  const handleRunNow = async (agentId: number) => {
    setRunningAgentId(agentId);
    setRunResult(null);
    try {
      const res = await fetch(`/api/agents/${agentId}/run`, { method: "POST" });
      const data = await res.json();
      if (data.run?.status === "success") {
        setRunResult({ agentId, status: "success", message: `Completed: ${data.run.sqlResult?.rowCount ?? 0} rows returned` });
      } else {
        setRunResult({ agentId, status: "failed", message: data.run?.error || data.error || "Execution failed" });
      }
    } catch (err: any) {
      setRunResult({ agentId, status: "failed", message: err.message || "Network error" });
    } finally {
      setRunningAgentId(null);
    }
  };

  const accessibleAgents = agents.filter((agent) =>
    selectedGroups.length === 0
      ? agent.groups.length === 0 ||
      agent.groups.some((g) => user.groups.some((ug) => ug.groupName === g))
      : agent.groups.some((g) => selectedGroups.includes(g))
  );

  const handleSaveAgent = (agent: Agent) => {
    updateAgent(agent);
    setEditingAgent(null);
  };

  return (
    <>
      {/* Group filter chip selector */}
      <div className="mb-6">
        <Label className="text-sm font-medium text-foreground mb-2">
          {t("filterByGroups")}
        </Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {userGroups.map((group) => (
            <button
              type="button"
              key={group}
              className={`px-3 py-1 rounded border text-xs ${selectedGroups.includes(group)
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-muted text-foreground border-border"
                }`}
              onClick={() =>
                setSelectedGroups((prev) =>
                  prev.includes(group)
                    ? prev.filter((g) => g !== group)
                    : [...prev, group]
                )
              }
            >
              {tGroup(group)}
            </button>
          ))}
          {userGroups.length === 0 && (
            <span className="text-xs text-muted-foreground">
              {t("noGroups")}
            </span>
          )}
        </div>
      </div>
      <div className="space-y-4">
        {accessibleAgents.map((agent) => (
          <div
            key={agent.id}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-foreground text-lg">
                    {tAgent(agent.name)}
                  </h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${agent.status === "active"
                        ? "bg-green-500/20 text-green-700"
                        : "bg-gray-500/20 text-gray-700"
                      }`}
                  >
                    {agent.status === "active"
                      ? `● ${t("active")}`
                      : `● ${t("paused")}`}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {tAgent(agent.description)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingAgent(agent)}
                  className="p-2 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => setVersionHistoryAgent(agent)}
                  className="p-2 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                  title="View version history"
                >
                  <History size={16} />
                </button>
                <button
                  onClick={() => setOutputLogAgent(agent)}
                  className="p-2 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                  title="View output log"
                >
                  <Mail size={16} />
                </button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onToggle(agent.id)}
                  className="gap-2"
                >
                  {agent.status === "active" ? (
                    <>
                      <Pause size={16} />
                      {t("pause")}
                    </>
                  ) : (
                    <>
                      <Play size={16} />
                      {t("resume")}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRunNow(agent.id)}
                  disabled={runningAgentId === agent.id}
                  className="gap-2 bg-violet-600 hover:bg-violet-700 text-white border-violet-700"
                >
                  {runningAgentId === agent.id ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Zap size={16} />
                      Run Now
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteAgent(agent.id)}
                  className="gap-2 text-destructive hover:text-destructive bg-transparent"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
              {/* Run result feedback */}
              {runResult && runResult.agentId === agent.id && (
                <div className={`mt-2 flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${runResult.status === "success"
                    ? "bg-green-500/10 text-green-600 border border-green-500/20"
                    : "bg-red-500/10 text-red-600 border border-red-500/20"
                  }`}>
                  {runResult.status === "success" ? <CheckCircle size={16} /> : <XCircle size={16} />}
                  {runResult.message}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
              {/* Group chips */}
              {agent.groups && agent.groups.length > 0 && (
                <div className="col-span-3 flex gap-1 mb-2">
                  {agent.groups.map((group) => (
                    <span
                      key={group}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded border border-blue-200"
                    >
                      {tGroup(group)}
                    </span>
                  ))}
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {t("schedule")}
                </p>
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Clock size={14} />
                  {tSchedule(agent.schedule)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {t("lastRun")}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {tTime(agent.lastRun)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {t("nextRun")}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {tTime(agent.nextRun)}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-muted-foreground mb-1">
                {t("monitoring")}
              </p>
              <p className="text-sm font-medium text-foreground flex items-center gap-2">
                {agent.monitoring ? (
                  <span className="text-green-600">● {t("monitoring")}</span>
                ) : (
                  <span className="text-gray-600">● {t("off")}</span>
                )}
              </p>
              <div className="flex gap-4">
                <p className="text-xs text-muted-foreground mt-1">
                  {agent.monitoringMetrics || t("metricsNotConfigured")}
                </p>
                {agent.monitoringAnomalies && (
                  <p className="text-xs text-destructive mt-1">
                    {t("alertCriteria")}: {agent.monitoringAnomalies}
                  </p>
                )}
              </div>
            </div>
            {/* Sources display */}
            {agent.sources &&
              (agent.sources.dataSources?.length > 0 ||
                agent.sources.knowledgeItems?.length > 0) && (
                <div className="col-span-3 flex flex-wrap gap-2 mb-2 mt-2">
                  <p className="text-foreground text-xs">{t("sources")} </p>
                  {agent.sources.dataSources?.map((ds: any) => (
                    <div
                      key={ds.name}
                      className="flex flex-row items-center gap-1 px-1 rounded-md border border-border bg-muted/40 min-w-[120px] max-w-xs"
                    >
                      <span
                        className="text-xs"
                        role="img"
                        aria-label="Data Source"
                      >
                        🗄️
                      </span>
                      <p className="text-xs text-foreground text-center break-words leading-snug">
                        {ds.name}
                      </p>
                    </div>
                  ))}
                  {agent.sources.knowledgeItems?.map((item: any) => (
                    <div
                      key={item.name}
                      className="flex flex-row items-center gap-1 px-1 rounded-md border border-border bg-muted/40 min-w-[120px] max-w-xs"
                    >
                      <span
                        className="text-xs"
                        role="img"
                        aria-label="Knowledge Item"
                      >
                        📄
                      </span>
                      <p className="text-xs text-foreground text-center break-words leading-snug">
                        {item.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
          </div>
        ))}
      </div>

      {editingAgent && (
        <AgentEditModal
          agent={editingAgent}
          onClose={() => setEditingAgent(null)}
          onSave={handleSaveAgent}
        />
      )}

      <VersionHistoryModal
        isOpen={versionHistoryAgent !== null}
        onClose={() => setVersionHistoryAgent(null)}
        entityId={versionHistoryAgent?.id || 0}
        entityType="agent"
        entityName={versionHistoryAgent?.name}
        onRestore={(version) => {
          updateAgent(version.data);
          setVersionHistoryAgent(null);
        }}
      />

      {outputLogAgent && (
        <AgentOutputLogModal
          isOpen={outputLogAgent !== null}
          onClose={() => setOutputLogAgent(null)}
          agentId={outputLogAgent.id}
          agentName={outputLogAgent.name}
        />
      )}
    </>
  );
}
