"use client";

import { useEffect } from "react";
import { AgentList } from "./agent-list";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function AgentBuilder() {
  const { t } = useTranslation();
  const { agents, toggleAgent, addAgent } = useQueryStore();

  // Hydrate agents from API on mount (merges persisted agents into Zustand)
  useEffect(() => {
    async function loadAgents() {
      try {
        const res = await fetch("/api/agents");
        const data = await res.json();
        if (data.agents && Array.isArray(data.agents)) {
          for (const agent of data.agents) {
            // Use getState() to read the LATEST store state (not the stale closure)
            const currentAgents = useQueryStore.getState().agents;
            const exists = currentAgents.find((a: any) => a.id === agent.id);
            if (!exists) {
              addAgent(agent);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load agents from API:", err);
      }
    }
    loadAgents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("agents")}
            </h1>
            <p className="text-muted-foreground mt-1">
              {t("agentsDescription")}
            </p>
          </div>
        </div>

        {agents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">{t("noAgentsYet")}</p>
          </div>
        ) : (
          <AgentList agents={agents} onToggle={toggleAgent} />
        )}
      </div>
    </div>
  );
}
