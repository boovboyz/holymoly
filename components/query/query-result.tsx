"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Zap, BarChart3, Table as TableIcon } from "lucide-react";
import { SharePopover } from "@/components/ui/share-popover";
import { AgentifyWizard } from "./agentify-wizard";
import { AddToDashboardModal } from "../dashboard/add-to-dashboard-modal";
import { useTranslation } from "@/lib/hooks/useTranslation";
import ReactMarkdown from "react-markdown";
import { SqlResultTable } from "./sql-result-table";
import { PlotlyChart } from "./plotly-chart";

interface QueryResultProps {
  response: string;
  data?: any;
  userQuery?: string;
  language?: string;
  suggestedQuestions?: string[];
  onSuggestedSelect?: (question: string) => void;
}

export function QueryResult({
  response,
  data,
  userQuery,
  language,
}: QueryResultProps) {
  const { t } = useTranslation();
  const [showAgentifyWizard, setShowAgentifyWizard] = useState<boolean>(false);
  const [showAddToDashboard, setShowAddToDashboard] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");

  // Placeholder sources
  let usedDataSources: { name: string; type: string; description: string }[] =
    [];
  let usedKnowledgeItems: { name: string; description: string }[] = [];

  const hasData = data?.manifest?.schema?.columns && data?.result?.data_array;

  if (showAgentifyWizard) {
    return (
      <AgentifyWizard
        userQuery={userQuery || ""}
        onClose={() => setShowAgentifyWizard(false)}
        chartData={data}
        sources={{
          dataSources: usedDataSources,
          knowledgeItems: usedKnowledgeItems,
        }}
      />
    );
  }

  if (showAddToDashboard) {
    return (
      <AddToDashboardModal
        onClose={() => setShowAddToDashboard(false)}
        chartData={data}
        userQuery={userQuery || ""}
        sources={{
          dataSources: usedDataSources,
          knowledgeItems: usedKnowledgeItems,
        }}
      />
    );
  }

  return (
    <div>
      {userQuery && (
        <p className="text-xs text-muted-foreground mb-1 font-semibold">
          Query: {userQuery}
        </p>
      )}
      {language && (
        <p className="text-xs text-muted-foreground mb-2">
          Language: {language}
        </p>
      )}
      <div className="text-sm text-card-foreground leading-relaxed mb-4">
        <ReactMarkdown>{response.replace(/\n/g, "  \n")}</ReactMarkdown>
      </div>

      {hasData && (
        <>
          {/* Chart / Table toggle */}
          <div className="flex items-center gap-1 mb-2">
            <button
              onClick={() => setViewMode("chart")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === "chart"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <BarChart3 size={14} />
              Chart
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === "table"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <TableIcon size={14} />
              Table
            </button>
          </div>

          {viewMode === "chart" ? (
            <PlotlyChart data={data} />
          ) : null}

          {viewMode === "table" ? (
            <SqlResultTable data={data} />
          ) : null}
        </>
      )}

      <div className="flex gap-2 mt-3">
        <Button
          size="sm"
          variant="outline"
          className="gap-2 bg-transparent"
          onClick={() => setShowAddToDashboard(true)}
        >
          <Plus size={16} />
          {t("addToDashboard")}
        </Button>
        <Button
          size="sm"
          className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() => setShowAgentifyWizard(true)}
        >
          <Zap size={16} />
          {t("agentify")}
        </Button>
        <SharePopover
          entityName={data?.title ? `widget: ${data.title}` : "query result"}
          widget={
            data
              ? {
                title: data.title || "Query Result",
                userQuery: userQuery || "",
                chartType: data.chartType,
                data: data,
              }
              : undefined
          }
        />
      </div>
    </div>
  );
}
