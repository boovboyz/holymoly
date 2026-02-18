"use client";

import type { Dashboard, Widget } from "@/lib/types";

import { useEffect, useState } from "react";
import { ArrowLeft, Trash2, Edit, History } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { SharePopover } from "@/components/ui/share-popover";
import { DashboardEditModal } from "./dashboard-edit-modal";
import { WidgetEditModal } from "./widget-edit-modal";
import { VersionHistoryModal } from "@/components/version-management/version-history-modal";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";
import { PlotlyChart } from "@/components/query/plotly-chart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface DashboardDetailProps {
  dashboardId: number;
  onBack: () => void;
}

export function DashboardDetail({ dashboardId, onBack }: DashboardDetailProps) {
  const { tDashboard, tWidget } = useTranslation();
  const [dashboard, setDashboard] = useState<Dashboard | undefined>(undefined);
  const [editingDashboard, setEditingDashboard] = useState<boolean>(false);
  const [editingWidget, setEditingWidget] = useState<Widget | undefined>(
    undefined
  );
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);
  const { dashboards, removeDashboardWidget, updateDashboard, updateWidget } =
    useQueryStore();

  const chartColors = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

  useEffect(() => {
    const found = dashboards.find((d) => d.id === dashboardId);
    setDashboard(found);
  }, [dashboardId, dashboards]);

  const handleSaveDashboard = (updated: Dashboard) => {
    updateDashboard(updated);
    setEditingDashboard(false);
  };

  const handleSaveWidget = (updated: Widget) => {
    updateWidget(dashboardId, updated);
    setEditingWidget(undefined);
  };

  if (!dashboard) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">Dashboard not found</p>
      </div>
    );
  }

  const isDatabricksData = (data: any) =>
    data?.manifest?.schema?.columns && data?.result?.data_array;

  const renderChart = (widget: Widget) => {
    // Databricks format: use PlotlyChart
    if (isDatabricksData(widget.data)) {
      return <PlotlyChart data={widget.data} />;
    }

    // Legacy format: use Recharts
    const chartData =
      widget.chartType === "pie"
        ? [
          { name: "Premium", value: widget.data.values?.[0] },
          { name: "Standard", value: widget.data.values?.[1] },
          { name: "Basic", value: widget.data.values?.[2] },
        ]
        : widget.chartType === "bar"
          ? [
            { name: "Q1", value: widget.data.values?.[0] },
            { name: "Q2", value: widget.data.values?.[1] },
            { name: "Q3", value: widget.data.values?.[2] },
            { name: "Q4", value: widget.data.values?.[3] },
          ]
          : (widget.data.values || []).map((v: number, i: number) => ({
            name: `Month ${i + 1}`,
            value: v,
          }));

    return (
      <ResponsiveContainer width="100%" height={300}>
        {widget.chartType === "pie" ? (
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry: any, index: number) => (
                <Cell
                  key={`cell-${index}`}
                  fill={chartColors[index % chartColors.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        ) : widget.chartType === "line" ? (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#3b82f6"
              strokeWidth={2}
            />
          </LineChart>
        ) : (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#3b82f6" />
          </BarChart>
        )}
      </ResponsiveContainer>
    );
  };

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-card rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-foreground" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">
                {tDashboard(dashboard.name)}
              </h1>
              <span className="bg-blue-500/10 text-blue-600 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                Sentinela Insurance Verified
              </span>
            </div>
            <p className="text-muted-foreground mt-1">
              {tDashboard(dashboard.description)}
            </p>
          </div>
          <button
            onClick={() => setShowVersionHistory(true)}
            className="p-2 hover:bg-card rounded-lg transition-colors text-muted-foreground hover:text-foreground"
            title="View version history"
          >
            <History size={20} />
          </button>
          <SharePopover
            entityName="dashboard"
            dashboard={{
              name: dashboard.name,
              description: dashboard.description,
              widgets: dashboard.widgets.map((w: any) => ({
                title: w.title,
                userQuery: w.userQuery,
                chartType: w.chartType,
                data: w.data,
              })),
            }}
          />
          <button
            onClick={() => setEditingDashboard(true)}
            className="p-2 hover:bg-card rounded-lg transition-colors text-muted-foreground hover:text-foreground"
          >
            <Edit size={20} />
          </button>
        </div>

        {/* Widgets Grid */}
        {dashboard.widgets.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {dashboard.widgets.map((widget: any) => (
              <div
                key={widget.id}
                className="bg-card border border-border rounded-lg p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-foreground">
                    {tWidget(widget.title)}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingWidget(widget)}
                      className="p-1 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() =>
                        removeDashboardWidget(dashboardId, widget.id)
                      }
                      className="p-1 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <Trash2 size={18} />
                    </button>
                    <SharePopover
                      entityName={`widget: ${widget.title}`}
                      widget={{
                        title: widget.title,
                        userQuery: widget.userQuery,
                        chartType: widget.chartType,
                        data: widget.data,
                      }}
                    />
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mb-4">
                  Query: {widget.userQuery}
                </div>

                <Tabs defaultValue="chart" className="w-full">
                  <TabsList className="mb-4">
                    <TabsTrigger value="chart">Chart</TabsTrigger>
                    <TabsTrigger value="data">Data</TabsTrigger>
                    <TabsTrigger value="sql">SQL</TabsTrigger>
                  </TabsList>

                  <TabsContent value="chart" className="min-h-[300px]">
                    {renderChart(widget)}
                  </TabsContent>

                  <TabsContent value="data" className="min-h-[300px]">
                    <div className="overflow-auto max-h-[300px] border rounded-md">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
                          <tr>
                            {isDatabricksData(widget.data) ? (
                              widget.data.manifest?.schema?.columns?.map((col: any) => (
                                <th key={col.name} className="px-4 py-3 font-medium">{col.name}</th>
                              ))
                            ) : (
                              <>
                                <th className="px-4 py-3 font-medium">Category</th>
                                <th className="px-4 py-3 font-medium">Value</th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {isDatabricksData(widget.data) ? (
                            widget.data.result?.data_array?.slice(0, 50).map((row: any[], i: number) => (
                              <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                                {row.map((cell, j) => (
                                  <td key={j} className="px-4 py-2 border-r last:border-0 text-foreground">{String(cell)}</td>
                                ))}
                              </tr>
                            ))
                          ) : (
                            // Legacy format fallback
                            (widget.chartType === "pie"
                              ? [
                                { name: "Premium", value: widget.data.values?.[0] },
                                { name: "Standard", value: widget.data.values?.[1] },
                                { name: "Basic", value: widget.data.values?.[2] },
                              ]
                              : widget.chartType === "bar"
                                ? [
                                  { name: "Q1", value: widget.data.values?.[0] },
                                  { name: "Q2", value: widget.data.values?.[1] },
                                  { name: "Q3", value: widget.data.values?.[2] },
                                  { name: "Q4", value: widget.data.values?.[3] },
                                ]
                                : (widget.data.values || []).map((v: number, i: number) => ({
                                  name: `Month ${i + 1}`,
                                  value: v,
                                }))
                            ).map((row: any, i: number) => (
                              <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                                <td className="px-4 py-2 border-r text-foreground">{row.name}</td>
                                <td className="px-4 py-2 text-foreground">{row.value}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </TabsContent>

                  <TabsContent value="sql" className="min-h-[300px]">
                    <div className="bg-muted/50 p-4 rounded-md overflow-auto max-h-[300px]">
                      <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">
                        {isDatabricksData(widget.data)
                          ? (widget.data.query || widget.userQuery)
                          : widget.userQuery}
                      </pre>
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Sources display */}
                {widget.sources &&
                  (widget.sources.dataSources?.length > 0 ||
                    widget.sources.knowledgeItems?.length > 0) && (
                    <div className="flex flex-wrap gap-2 mb-3 mt-4">
                      <p className="text-foreground text-xs">Sources: </p>
                      {widget.sources.dataSources?.map((ds: any) => (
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
                      {widget.sources.knowledgeItems?.map((item: any) => (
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
        ) : (
          <div className="text-center py-12 bg-card border border-border rounded-lg">
            <p className="text-muted-foreground">
              No widgets in this dashboard yet
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Add visualizations from query results to get started
            </p>
          </div>
        )}
      </div>

      {editingDashboard && (
        <DashboardEditModal
          dashboard={dashboard}
          onClose={() => setEditingDashboard(false)}
          onSave={handleSaveDashboard}
        />
      )}

      {editingWidget && (
        <WidgetEditModal
          widget={editingWidget}
          onClose={() => setEditingWidget(undefined)}
          onSave={handleSaveWidget}
        />
      )}

      <VersionHistoryModal
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        entityId={dashboardId}
        entityType="dashboard"
        entityName={dashboard?.name}
        onRestore={(version) => {
          updateDashboard(version.data);
          setShowVersionHistory(false);
        }}
      />
    </div>
  );
}
