"use client";

import { useState } from "react";
import { X, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/utils";
import { useQueryStore } from "../../lib/store/query-store";

interface AddToDashboardModalProps {
  onClose: () => void;
  chartData: any;
  userQuery: string;
  sources: {
    dataSources: { name: string; type: string; description: string }[];
    knowledgeItems: { name: string; description: string }[];
  };
}

export function AddToDashboardModal({
  onClose,
  chartData,
  userQuery,
  sources,
}: AddToDashboardModalProps) {
  const [selectedDashboardId, setSelectedDashboardId] = useState<number | null>(
    null
  );
  const [showCreateNew, setShowCreateNew] = useState<boolean>(false);
  const [newDashboardName, setNewDashboardName] = useState<string>("");
  const [newDashboardDescription, setNewDashboardDescription] =
    useState<string>("");
  const [widgetTitle, setWidgetTitle] = useState<string>("");
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);

  const { dashboards, addWidgetToDashboard, addDashboard } = useQueryStore();

  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);

  const handleGroupToggle = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const handleAddToExisting = () => {
    if (!selectedDashboardId || !widgetTitle.trim()) return;

    const newWidget = {
      id: Date.now(),
      title: widgetTitle,
      chartType: chartData?.chartType || "bar",
      data: chartData,
      userQuery,
      sources,
      createdAt: new Date().toISOString(),
    };

    addWidgetToDashboard(selectedDashboardId, newWidget);
    onClose();
  };

  const handleCreateAndAdd = () => {
    if (!newDashboardName.trim() || !widgetTitle.trim()) return;

    const newDashboard = {
      id: Date.now(),
      name: newDashboardName,
      description: newDashboardDescription,
      widgets: [
        {
          id: Date.now() + 1,
          title: widgetTitle,
          chartType: chartData?.chartType || "bar",
          data: chartData,
          userQuery,
          sources,
          createdAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      groups: selectedGroups,
    };

    addDashboard(newDashboard);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Add to Dashboard
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-background rounded"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Widget Title
            </label>
            <input
              type="text"
              value={widgetTitle}
              onChange={(e) => setWidgetTitle(e.target.value)}
              placeholder="e.g., Revenue by Region"
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {!showCreateNew && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Select Dashboard
              </label>
              <div className="space-y-2">
                {dashboards.length > 0 ? (
                  dashboards.map((dashboard) => (
                    <div
                      key={dashboard.id}
                      onClick={() => setSelectedDashboardId(dashboard.id)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedDashboardId === dashboard.id
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground">
                            {dashboard.name}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {dashboard.description}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {dashboard.widgets.length} widgets
                          </p>
                        </div>
                        {selectedDashboardId === dashboard.id && (
                          <Check size={20} className="text-primary mt-1" />
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm py-4">
                    No dashboards yet. Create a new one below.
                  </p>
                )}
              </div>

              <button
                onClick={() => setShowCreateNew(true)}
                className="mt-4 w-full p-3 rounded-lg border border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors flex items-center justify-center gap-2 text-foreground"
              >
                <Plus size={18} />
                Create New Dashboard
              </button>
            </div>
          )}

          {showCreateNew && (
            <div className="space-y-4 p-4 rounded-lg border border-border bg-background/50">
              <h3 className="font-semibold text-foreground">
                Create New Dashboard
              </h3>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Dashboard Name
                </label>
                <input
                  type="text"
                  value={newDashboardName}
                  onChange={(e) => setNewDashboardName(e.target.value)}
                  placeholder="e.g., Sales Overview"
                  className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  value={newDashboardDescription}
                  onChange={(e) => setNewDashboardDescription(e.target.value)}
                  placeholder="Describe this dashboard..."
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Groups
                </label>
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
                      {group}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowCreateNew(false)}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-6 mt-6 border-t border-border">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={showCreateNew ? handleCreateAndAdd : handleAddToExisting}
            disabled={
              !widgetTitle.trim() ||
              (!showCreateNew && !selectedDashboardId) ||
              (showCreateNew && !newDashboardName.trim())
            }
            className="flex-1 bg-primary hover:bg-primary/90"
          >
            Add to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
