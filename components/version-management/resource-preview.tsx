"use client";

import type { EntityType } from "@/lib/types";

import { BarChart, LineChart, PieChart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ResourcePreviewProps {
  data: any;
  entityType: EntityType;
  compact?: boolean;
  className?: string;
}

export function ResourcePreview({
  data,
  entityType,
  compact = false,
  className = "",
}: ResourcePreviewProps) {
  if (!data) {
    return (
      <Card className={`p-4 text-center text-muted-foreground ${className}`}>
        No data available
      </Card>
    );
  }

  const containerClass = compact ? "p-3 text-xs" : "p-4 text-sm";

  switch (entityType) {
    case "dashboard":
      return (
        <Card
          className={`${containerClass} bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 ${className}`}
        >
          <div className="space-y-3">
            <div>
              <div className="font-bold text-blue-900 truncate">
                {data.name || "Untitled Dashboard"}
              </div>
              {data.description && (
                <div className="text-blue-800 line-clamp-1 text-xs">
                  {data.description}
                </div>
              )}
            </div>

            {/* Widget Grid Preview */}
            {data.widgets && data.widgets.length > 0 ? (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-blue-700">
                  {data.widgets.length} widget
                  {data.widgets.length !== 1 ? "s" : ""}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {data.widgets.slice(0, 4).map((widget: any, i: number) => (
                    <div
                      key={i}
                      className="bg-white border border-blue-200 rounded p-2 flex flex-col items-center justify-center h-24"
                    >
                      {/* Mini Chart Preview */}
                      {widget.chartType === "bar" && (
                        <svg viewBox="0 0 60 40" className="w-full h-full">
                          <rect
                            x="5"
                            y="20"
                            width="8"
                            height="15"
                            fill="#3b82f6"
                          />
                          <rect
                            x="16"
                            y="10"
                            width="8"
                            height="25"
                            fill="#60a5fa"
                          />
                          <rect
                            x="27"
                            y="15"
                            width="8"
                            height="20"
                            fill="#93c5fd"
                          />
                          <rect
                            x="38"
                            y="5"
                            width="8"
                            height="30"
                            fill="#60a5fa"
                          />
                          <rect
                            x="49"
                            y="12"
                            width="8"
                            height="23"
                            fill="#3b82f6"
                          />
                        </svg>
                      )}
                      {widget.chartType === "line" && (
                        <svg viewBox="0 0 60 40" className="w-full h-full">
                          <polyline
                            points="5,25 15,10 25,20 35,8 45,18 55,5"
                            fill="none"
                            stroke="#8b5cf6"
                            strokeWidth="2"
                          />
                          <circle cx="5" cy="25" r="2" fill="#8b5cf6" />
                          <circle cx="15" cy="10" r="2" fill="#8b5cf6" />
                          <circle cx="25" cy="20" r="2" fill="#8b5cf6" />
                          <circle cx="35" cy="8" r="2" fill="#8b5cf6" />
                          <circle cx="45" cy="18" r="2" fill="#8b5cf6" />
                          <circle cx="55" cy="5" r="2" fill="#8b5cf6" />
                        </svg>
                      )}
                      {widget.chartType === "pie" && (
                        <svg viewBox="0 0 40 40" className="w-full h-full">
                          {/* Pie chart approximation */}
                          <circle cx="20" cy="20" r="15" fill="#10b981" />
                          <circle cx="20" cy="20" r="12" fill="#ecfdf5" />
                          <path
                            d="M20,8 A12,12 0 0,1 31.24,11.24 L26.25,15.34 A6,6 0 0,0 20,14 Z"
                            fill="#10b981"
                          />
                          <path
                            d="M31.24,11.24 A12,12 0 0,1 28.76,30.35 L25.03,25.18 A6,6 0 0,0 26.25,15.34 Z"
                            fill="#34d399"
                          />
                        </svg>
                      )}
                      <div className="text-xs text-blue-700 font-semibold mt-1 text-center">
                        {(widget.title || "Widget").substring(0, 8)}
                      </div>
                    </div>
                  ))}
                  {data.widgets.length > 4 && (
                    <div className="bg-white border border-blue-200 rounded p-2 flex items-center justify-center h-24">
                      <div className="text-xs text-blue-700 font-semibold text-center">
                        +{data.widgets.length - 4} more
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Badge
                variant="outline"
                className="text-blue-700 bg-white border-blue-300 text-xs"
              >
                No widgets
              </Badge>
            )}
          </div>
        </Card>
      );

    case "widget":
      const chartIcons: Record<string, React.ReactNode> = {
        bar: <BarChart size={20} className="text-orange-600" />,
        line: <LineChart size={20} className="text-purple-600" />,
        pie: <PieChart size={20} className="text-green-600" />,
      };

      return (
        <Card
          className={`${containerClass} bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 ${className}`}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="font-bold text-orange-900 truncate flex-1">
                {data.title || "Untitled Widget"}
              </div>
              <div className="flex-shrink-0">
                {chartIcons[data.chartType] || <BarChart size={16} />}
              </div>
            </div>
            {data.userQuery && (
              <div className="text-orange-800 text-xs line-clamp-2 italic">
                "{data.userQuery}"
              </div>
            )}
            <div className="flex items-center gap-2">
              <Badge className="bg-orange-600 text-white text-xs">
                {(data.chartType || "unknown").toUpperCase()}
              </Badge>
              {data.data && (
                <Badge
                  variant="outline"
                  className="text-orange-700 bg-white border-orange-300 text-xs"
                >
                  {Object.keys(data.data).length} data points
                </Badge>
              )}
            </div>
          </div>
        </Card>
      );

    case "agent":
      return (
        <Card
          className={`${containerClass} bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 ${className}`}
        >
          <div className="space-y-2">
            <div className="font-bold text-purple-900 truncate">
              {data.name || "Untitled Agent"}
            </div>
            {data.description && (
              <div className="text-purple-800 line-clamp-2">
                {data.description}
              </div>
            )}
            <div className="text-purple-700 text-xs line-clamp-2">
              Query: {data.query || "No query"}
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              <Badge className="bg-purple-600 text-white text-xs capitalize">
                {data.status || "unknown"}
              </Badge>
              {data.scheduleType && (
                <Badge
                  variant="outline"
                  className="text-purple-700 bg-white border-purple-300 text-xs"
                >
                  {data.scheduleType}
                </Badge>
              )}
              {data.monitoring && (
                <Badge
                  variant="secondary"
                  className="text-xs bg-purple-100 text-purple-700"
                >
                  Monitored
                </Badge>
              )}
              {data.alerting && (
                <Badge
                  variant="secondary"
                  className="text-xs bg-purple-100 text-purple-700"
                >
                  Alerts
                </Badge>
              )}
            </div>
          </div>
        </Card>
      );

    case "knowledge_base":
      return (
        <Card
          className={`${containerClass} bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200 ${className}`}
        >
          <div className="space-y-2">
            <div className="font-bold text-cyan-900 truncate">
              {data.name || "Untitled Knowledge Base"}
            </div>
            {data.description && (
              <div className="text-cyan-800 line-clamp-2">
                {data.description}
              </div>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              {Array.isArray(data.dataSources) &&
              data.dataSources.length > 0 ? (
                data.dataSources.slice(0, 6).map((ds: any) => (
                  <div key={ds.id} className="flex flex-col items-center w-20">
                    <div className="w-12 h-12 rounded bg-white border border-cyan-200 flex items-center justify-center mb-1">
                      {/* Icon by type */}
                      {ds.type === "sql" && (
                        <span className="text-blue-600">DB</span>
                      )}
                      {ds.type === "json" && (
                        <span className="text-green-600">JSON</span>
                      )}
                      {ds.type === "csv" && (
                        <span className="text-orange-600">CSV</span>
                      )}
                      {ds.type === "xlsx" && (
                        <span className="text-lime-600">XLSX</span>
                      )}
                      {ds.type === "document" && (
                        <span className="text-purple-600">DOC</span>
                      )}
                      {ds.type === "image" && (
                        <span className="text-pink-600">IMG</span>
                      )}
                      {ds.type === "video" && (
                        <span className="text-cyan-600">VID</span>
                      )}
                    </div>
                    <div
                      className="text-xs text-cyan-900 truncate w-full text-center"
                      title={ds.name}
                    >
                      {ds.name}
                    </div>
                  </div>
                ))
              ) : (
                <span className="text-xs text-cyan-700">No data sources</span>
              )}
              {Array.isArray(data.dataSources) &&
                data.dataSources.length > 6 && (
                  <div className="flex items-center justify-center w-12 h-12 rounded bg-white border border-cyan-200 text-cyan-700 font-bold">
                    +{data.dataSources.length - 6}
                  </div>
                )}
            </div>
          </div>
        </Card>
      );

    case "data_source":
      return (
        <Card
          className={`${containerClass} bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 ${className}`}
        >
          <div className="space-y-2">
            <div className="font-bold text-emerald-900 truncate">
              {data.name || "Untitled Data Source"}
            </div>
            {data.description && (
              <div className="text-emerald-800 line-clamp-2">
                {data.description}
              </div>
            )}
            <div className="text-emerald-700 text-xs">
              Type:{" "}
              <span className="font-semibold capitalize">
                {data.type || "unknown"}
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {data.connectionString && (
                <Badge
                  variant="outline"
                  className="text-emerald-700 bg-white border-emerald-300 text-xs"
                >
                  Connected
                </Badge>
              )}
              {data.credentials && (
                <Badge
                  variant="secondary"
                  className="text-xs bg-emerald-100 text-emerald-700"
                >
                  Configured
                </Badge>
              )}
              {data.lastSyncTime && (
                <Badge
                  variant="secondary"
                  className="text-xs bg-emerald-100 text-emerald-700"
                >
                  Last sync: {new Date(data.lastSyncTime).toLocaleDateString()}
                </Badge>
              )}
            </div>
          </div>
        </Card>
      );

    case "knowledge_item":
      return (
        <Card
          className={`${containerClass} bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 ${className}`}
        >
          <div className="space-y-2">
            <div className="font-bold text-yellow-900 truncate">
              {data.title || "Untitled Knowledge Item"}
            </div>
            {data.description && (
              <div className="text-yellow-800 line-clamp-2">
                {data.description}
              </div>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              {data.category && (
                <Badge className="bg-yellow-600 text-white text-xs">
                  {data.category}
                </Badge>
              )}
              {Array.isArray(data.tags) &&
                data.tags.length > 0 &&
                data.tags.map((tag: string) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="text-yellow-700 bg-white border-yellow-300 text-xs flex items-center gap-1"
                  >
                    <span>🏷️</span> {tag}
                  </Badge>
                ))}
            </div>
          </div>
        </Card>
      );
    default:
      return (
        <Card className={`${containerClass} ${className}`}>
          <div className="text-muted-foreground">
            Unknown resource type: {entityType}
          </div>
        </Card>
      );
  }
}
