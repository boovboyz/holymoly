"use client";

import type { ActivityLog, ResourceType, LogAction } from "@/lib/types";

import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Logger } from "@/lib/logging";
import { formatDate } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

const ACTION_COLORS: Record<LogAction, string> = {
  query_made: "bg-blue-100 text-blue-800",
  dashboard_created: "bg-green-100 text-green-800",
  dashboard_updated: "bg-green-100 text-green-800",
  dashboard_deleted: "bg-red-100 text-red-800",
  widget_created: "bg-purple-100 text-purple-800",
  widget_updated: "bg-purple-100 text-purple-800",
  widget_deleted: "bg-red-100 text-red-800",
  agent_created: "bg-orange-100 text-orange-800",
  agent_updated: "bg-orange-100 text-orange-800",
  agent_deleted: "bg-red-100 text-red-800",
  knowledge_base_created: "bg-cyan-100 text-cyan-800",
  knowledge_base_updated: "bg-cyan-100 text-cyan-800",
  knowledge_base_deleted: "bg-red-100 text-red-800",
  knowledge_item_created: "bg-indigo-100 text-indigo-800",
  knowledge_item_updated: "bg-indigo-100 text-indigo-800",
  knowledge_item_deleted: "bg-red-100 text-red-800",
  data_source_created: "bg-yellow-100 text-yellow-800",
  data_source_updated: "bg-yellow-100 text-yellow-800",
  data_source_deleted: "bg-red-100 text-red-800",
};

const formatAction = (action: string): string => {
  return action
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export function ActivityLogs() {
  const { t } = useTranslation();
  // Filter and sort state
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterAction, setFilterAction] = useState<LogAction | "all">("all");
  const [filterResourceType, setFilterResourceType] = useState<
    ResourceType | "all"
  >("all");
  const [sortDirection, setSortDirection] = useState<"newest" | "oldest">(
    "newest"
  );
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null);
  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 10;

  const allLogs: ActivityLog[] = Logger.getAllLogs();

  const filteredLogs: ActivityLog[] = useMemo(() => {
    let filtered = allLogs;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.action.includes(searchTerm.toLowerCase()) ||
          log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.resourceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.details?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by action
    if (filterAction !== "all") {
      filtered = filtered.filter((log) => log.action === filterAction);
    }

    // Filter by resource type
    if (filterResourceType !== "all") {
      filtered = filtered.filter(
        (log) => log.resourceType === filterResourceType
      );
    }

    // Sort
    if (sortDirection === "newest") {
      filtered = filtered.sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } else {
      filtered = filtered.sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    }

    return filtered;
  }, [allLogs, searchTerm, filterAction, filterResourceType, sortDirection]);

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const paginatedLogs: ActivityLog[] = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, currentPage]);

  // Reset to first page if filters/search change and current page is out of range
  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(1);
  }

  const resourceTypes: Set<ResourceType> = new Set(
    allLogs.map((log) => log.resourceType)
  );
  const actions: Set<LogAction> = new Set(allLogs.map((log) => log.action));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          {t("activityLogs")}
        </h2>
        <p className="text-muted-foreground">
          Track all system activities and changes
        </p>
      </div>

      {/* Controls */}
      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Search
            </label>
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-background border-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Action
            </label>
            <Select
              value={filterAction}
              onValueChange={(value) =>
                setFilterAction(value as LogAction | "all")
              }
            >
              <SelectTrigger className="bg-background border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {Array.from(actions).map((action) => (
                  <SelectItem key={action} value={action}>
                    {formatAction(action)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Resource Type
            </label>
            <Select
              value={filterResourceType}
              onValueChange={(value) =>
                setFilterResourceType(value as ResourceType | "all")
              }
            >
              <SelectTrigger className="bg-background border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Array.from(resourceTypes).map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() +
                      type.slice(1).replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Sort
            </label>
            <Select
              value={sortDirection}
              onValueChange={(value) =>
                setSortDirection(value as "newest" | "oldest")
              }
            >
              <SelectTrigger className="bg-background border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Removed Export Logs and Clear All buttons */}
      </Card>

      {/* Logs Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No logs found
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedLogs.map((log) => (
                    <>
                      <tr
                        key={log.id}
                        className="border-t border-border hover:bg-muted/50"
                      >
                        <TableCell className="w-10">
                          <button
                            onClick={() =>
                              setExpandedLogId(
                                expandedLogId === log.id ? null : log.id
                              )
                            }
                            className="p-1 hover:bg-background rounded"
                          >
                            {expandedLogId === log.id ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap">
                          {formatDate(log.timestamp)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={`${ACTION_COLORS[log.action]} text-xs`}
                          >
                            {formatAction(log.action)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          <div className="font-medium">
                            {log.resourceName || "-"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {log.resourceType.charAt(0).toUpperCase() +
                              log.resourceType.slice(1).replace(/_/g, " ")}
                            {log.resourceId && ` (ID: ${log.resourceId})`}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{log.user}</TableCell>
                        <TableCell className="text-sm text-muted-foreground truncate">
                          {log.details || "-"}
                        </TableCell>
                      </tr>
                      {expandedLogId === log.id && (
                        <tr className="bg-muted">
                          <TableCell
                            colSpan={6}
                            className="p-0 border-t border-border"
                          >
                            <div className="p-4">
                              <div className="space-y-3">
                                <div>
                                  <h4 className="text-sm font-semibold text-foreground mb-2">
                                    Full Details
                                  </h4>
                                  <div className="bg-background p-3 rounded border border-border text-sm space-y-2">
                                    <div>
                                      <span className="font-medium">
                                        Log ID:
                                      </span>{" "}
                                      {log.id}
                                    </div>
                                    <div>
                                      <span className="font-medium">
                                        Details:
                                      </span>{" "}
                                      {log.details || "N/A"}
                                    </div>
                                    <div>
                                      <span className="font-medium">
                                        IP Address:
                                      </span>{" "}
                                      {log.ipAddress || "N/A"}
                                    </div>
                                    {log.changes && (
                                      <div>
                                        <span className="font-medium">
                                          Changes:
                                        </span>
                                        <pre className="text-xs bg-card p-2 rounded mt-1 overflow-auto">
                                          {JSON.stringify(log.changes, null, 2)}
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </tr>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between bg-muted p-4 border-t border-border">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Prev
                </Button>
                {(() => {
                  const pageButtons: React.ReactNode[] = [];
                  const showPages = [];
                  if (totalPages <= 7) {
                    for (let i = 1; i <= totalPages; i++) showPages.push(i);
                  } else {
                    showPages.push(1);
                    if (currentPage > 4) showPages.push("...");
                    for (
                      let i = Math.max(2, currentPage - 1);
                      i <= Math.min(totalPages - 1, currentPage + 1);
                      i++
                    ) {
                      if (i !== 1 && i !== totalPages) showPages.push(i);
                    }
                    if (currentPage < totalPages - 3) showPages.push("...");
                    showPages.push(totalPages);
                  }
                  showPages.forEach((page, idx) => {
                    if (page === "...") {
                      pageButtons.push(
                        <span
                          key={"ellipsis-" + idx}
                          className="px-2 text-muted-foreground"
                        >
                          ...
                        </span>
                      );
                    } else {
                      pageButtons.push(
                        <Button
                          key={page}
                          variant={page === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page as number)}
                          className={page === currentPage ? "font-bold" : ""}
                        >
                          {page}
                        </Button>
                      );
                    }
                  });
                  return pageButtons;
                })()}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
                {/* Direct page input */}
                <span className="ml-2 text-sm">Go to</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  defaultValue={currentPage}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const val = Number((e.target as HTMLInputElement).value);
                      if (!isNaN(val) && val >= 1 && val <= totalPages)
                        setCurrentPage(val);
                    }
                  }}
                  onBlur={(e) => {
                    const val = Number(e.target.value);
                    if (!isNaN(val) && val >= 1 && val <= totalPages)
                      setCurrentPage(val);
                  }}
                  className="w-14 px-2 py-1 border rounded text-center bg-background border-input focus:outline-none focus:ring-2 focus:ring-primary"
                  aria-label="Go to page"
                />
              </div>
            </div>
            {/* Summary */}
            <div className="bg-muted p-4 border-t border-border text-sm text-muted-foreground">
              Showing {paginatedLogs.length} of {filteredLogs.length} filtered
              logs ({allLogs.length} total)
            </div>
          </>
        )}
      </div>
    </div>
  );
}
