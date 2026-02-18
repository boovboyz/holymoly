"use client";

import type { Agent, Dashboard, KnowledgeItem, Widget } from "@/lib/types";

import { useState } from "react";
import { Plus, Search, Tag, Trash2, Edit, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { VersionHistoryModal } from "@/components/version-management/version-history-modal";
import { VersionManager } from "@/lib/versioning";
import { KnowledgeForm } from "./knowledge-form";
import { KnowledgeItemFormModal } from "./knowledge-item-edit-modal";
import { DataSourceManager } from "./data-source-manager";
import { getCurrentUser } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function KnowledgeBase() {
  const { t, tGroup, tKnowledge, tCategory, tTime } = useTranslation();
  const [showForm, setShowForm] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"sources" | "items">("sources");
  const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);
  const [items, setItems] = useState<KnowledgeItem[]>([
    {
      id: 1,
      title: "Revenue Definition",
      description:
        "Total revenue includes all sales from products and services",
      category: "Metrics",
      tags: ["finance", "sales"],
      createdAt: "2 days ago",
      groups: ["Engineering", "Sales"],
    },
    {
      id: 2,
      title: "Customer Segments",
      description:
        "Premium: High-value customers, Standard: Regular customers, Basic: New customers",
      category: "Definitions",
      tags: ["customers", "segments"],
      createdAt: "1 week ago",
      groups: ["HR"],
    },
  ]);

  // Placeholder data
  if (typeof window !== "undefined") {
    try {
      const store = require("@/lib/store/query-store").useQueryStore.getState();
      if (
        store.dashboards &&
        store.dashboards.length > 0 &&
        store.dashboards[0].widgets &&
        store.dashboards[0].widgets.length > 0
      ) {
        const widget = store.dashboards[0].widgets[0];
        if (!widget.sources) widget.sources = {};
        if (!widget.sources.knowledgeItems) widget.sources.knowledgeItems = [];
        if (
          !widget.sources.knowledgeItems.some(
            (ki: { name: string; description: string }) =>
              ki.name === "Revenue Definition"
          )
        ) {
          widget.sources.knowledgeItems.push({ name: "Revenue Definition" });
        }
      }
    } catch (e) {
      // ignore if store is not available
    }
  }

  const handleAddItem = (item: Omit<KnowledgeItem, "id" | "createdAt">) => {
    if (editingItem) {
      // Update existing item
      const updated = { ...editingItem, ...item };
      setItems(items.map((i) => (i.id === editingItem.id ? updated : i)));
      VersionManager.createVersion(updated, updated.id, "knowledge_item", {
        user: "current_user",
        changeDescription: "Knowledge item updated",
        previousVersion: editingItem,
      });
      setEditingItem(null);
    } else {
      // Add new item
      const newItem: KnowledgeItem = {
        ...item,
        id: items.length + 1,
        createdAt: "Just now",
      };
      setItems([newItem, ...items]);
      VersionManager.createVersion(newItem, newItem.id, "knowledge_item", {
        user: "current_user",
        changeDescription: "Knowledge item created",
      });
    }
    setShowForm(false);
  };

  const [showVersionHistoryFor, setShowVersionHistoryFor] =
    useState<KnowledgeItem | null>(null);

  const handleDelete = (id: number) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  // Separate group filters for each tab
  const [selectedGroupsItems, setSelectedGroupsItems] = useState<string[]>([]);
  const [selectedGroupsBases, setSelectedGroupsBases] = useState<string[]>([]);
  // Filter for knowledge items
  const filteredItems = items.filter(
    (item) =>
      (selectedGroupsItems.length === 0
        ? item.groups.length === 0 ||
          item.groups.some((g) => user.groups.some((ug) => ug.groupName === g))
        : item.groups.some((g) => selectedGroupsItems.includes(g))) &&
      (item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (showForm) {
    return (
      <KnowledgeForm onClose={() => setShowForm(false)} onAdd={handleAddItem} />
    );
  }

  if (editingItem) {
    return (
      <div className="p-8">
        <KnowledgeItemFormModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={(item) => {
            handleAddItem(item);
            setEditingItem(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-full">
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("sources")}
          className={`px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "sources"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("knowledgeBases")}
        </button>
        <button
          onClick={() => setActiveTab("items")}
          className={`px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "items"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("knowledgeItems")}
        </button>
      </div>

      {activeTab === "sources" ? (
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  {t("knowledgeBases")}
                </h1>
                <p className="text-muted-foreground mt-1">
                  {t("manageKnowledgeBases")}
                </p>
              </div>
            </div>
            {/* Group filter chip selector for knowledge bases, only show if not in detail view */}
            <DataSourceManager
              selectedGroups={selectedGroupsBases}
              renderGroupFilter={({ isDetailView }) =>
                !isDetailView && (
                  <div className="mb-4">
                    <Label className="text-sm font-medium text-foreground mb-2">
                      {t("filterByGroups")}
                    </Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {userGroups.map((group) => (
                        <button
                          type="button"
                          key={group}
                          className={`px-3 py-1 rounded border text-xs ${
                            selectedGroupsBases.includes(group)
                              ? "bg-blue-600 text-white border-blue-700"
                              : "bg-muted text-foreground border-border"
                          }`}
                          onClick={() =>
                            setSelectedGroupsBases((prev) =>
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
                )
              }
            />
          </div>
        </div>
      ) : (
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  {t("knowledgeItems")}
                </h1>
                <p className="text-muted-foreground mt-1">
                  {t("defineMetrics")}
                </p>
              </div>
              <Button
                onClick={() => setShowForm(true)}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                <Plus size={18} />
                {t("addItem")}
              </Button>
            </div>
            {/* Group filter chip selector for knowledge items */}
            <div className="mb-4">
              <Label className="text-sm font-medium text-foreground mb-2">
                {t("filterByGroups")}
              </Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {userGroups.map((group) => (
                  <button
                    type="button"
                    key={group}
                    className={`px-3 py-1 rounded border text-xs ${
                      selectedGroupsItems.includes(group)
                        ? "bg-blue-600 text-white border-blue-700"
                        : "bg-muted text-foreground border-border"
                    }`}
                    onClick={() =>
                      setSelectedGroupsItems((prev) =>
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
            <div className="mb-6">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchKnowledgeBase")}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="space-y-4">
              {filteredItems.map((item) => {
                // Reverse lookup: find widgets and agents that use this knowledge item as a source
                const { dashboards, agents } =
                  require("@/lib/store/query-store").useQueryStore.getState();
                const referencingWidgets = dashboards.flatMap((d: Dashboard) =>
                  d.widgets
                    .filter((w) =>
                      w.sources?.knowledgeItems?.some(
                        (ki) => ki.name === item.title
                      )
                    )
                    .map((w) => ({ ...w, dashboardName: d.name }))
                );
                const referencingAgents = agents.filter((a: Agent) =>
                  a.sources?.knowledgeItems?.some(
                    (ki) => ki.name === item.title
                  )
                );
                return (
                  <div
                    key={item.id}
                    className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground text-lg">
                          {tKnowledge(item.title)}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {tKnowledge(item.description)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowVersionHistoryFor(item)}
                          className="p-2 hover:bg-background rounded text-muted-foreground hover:text-blue-600 transition-colors"
                          title="View version history"
                        >
                          <History size={18} />
                        </button>
                        <button
                          onClick={() => setEditingItem(item)}
                          className="p-2 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 hover:bg-background rounded text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 pt-3 border-t border-border">
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        {tCategory(item.category)}
                      </span>
                      <div className="flex gap-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded flex items-center gap-1"
                          >
                            <Tag size={12} />
                            {tag}
                          </span>
                        ))}
                      </div>
                      {/* Group chips */}
                      {item.groups && item.groups.length > 0 && (
                        <div className="flex gap-1 ml-2">
                          {item.groups.map((group) => (
                            <span
                              key={group}
                              className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded border border-blue-200"
                            >
                              {tGroup(group)}
                            </span>
                          ))}
                        </div>
                      )}
                      <span className="text-xs text-muted-foreground ml-auto">
                        {tTime(item.createdAt)}
                      </span>
                    </div>
                    {/* Show referencing widgets/agents */}
                    <div className="mt-4">
                      <h4 className="text-sm font-semibold text-foreground mb-1">
                        {t("usedInWidgetsAgents")}
                      </h4>
                      {referencingWidgets.length > 0 ||
                      referencingAgents.length > 0 ? (
                        <div className="flex flex-wrap gap-3">
                          {referencingWidgets.map((widget: Widget) => (
                            <div
                              key={widget.id}
                              className="flex flex-col items-start p-1 border rounded bg-muted/40 min-w-[90px] max-w-[120px]"
                            >
                              <span className="text-xs text-muted-foreground">
                                {t("widget")}
                              </span>
                              <span className="text-foreground text-xs break-words">
                                {widget.title}
                              </span>
                            </div>
                          ))}
                          {referencingAgents.map((agent: Agent) => (
                            <div
                              key={agent.id}
                              className="flex flex-col items-start p-1 border rounded bg-muted/40 min-w-[90px] max-w-[120px]"
                            >
                              <span className="text-xs text-muted-foreground">
                                {t("agent")}
                              </span>
                              <span className="text-foreground text-xs break-words">
                                {agent.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-muted-foreground text-xs">
                          {t("noUsageYet")}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {showVersionHistoryFor && (
                <VersionHistoryModal
                  isOpen={!!showVersionHistoryFor}
                  onClose={() => setShowVersionHistoryFor(null)}
                  entityId={showVersionHistoryFor.id}
                  entityType="knowledge_item"
                  entityName={showVersionHistoryFor.title}
                  onRestore={(version) => {
                    // Restore the version in the UI
                    setItems((prev) =>
                      prev.map((i) =>
                        i.id === showVersionHistoryFor.id
                          ? { ...i, ...version.data }
                          : i
                      )
                    );
                    setShowVersionHistoryFor(null);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
