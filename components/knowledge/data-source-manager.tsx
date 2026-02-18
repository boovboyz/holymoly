"use client";

import { useState } from "react";
import { Plus, ChevronRight, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KnowledgeBaseDetail } from "./knowledge-base-detail";
import { useQueryStore } from "@/lib/store/query-store";
import { getCurrentUser } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function DataSourceManager({
  selectedGroups,
  renderGroupFilter,
}: {
  selectedGroups?: string[];
  renderGroupFilter?: (args: { isDetailView: boolean }) => React.ReactNode;
}) {
  const { t, tGroup, tKnowledge, tTime } = useTranslation();
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] = useState<
    number | null
  >(null);
  const [showCreateKB, setShowCreateKB] = useState<boolean>(false);
  const [kbName, setKbName] = useState<string>("");
  const [kbDescription, setKbDescription] = useState<string>("");
  const [kbGroups, setKbGroups] = useState<string[]>([]);
  const {
    knowledgeBases,
    addKnowledgeBase,
    deleteKnowledgeBase,
    removeDataSourceFromKnowledgeBase,
    updateDataSourceInKnowledgeBase,
    updateKnowledgeBase,
    dashboards,
    agents,
  } = useQueryStore();
  const currentUser = getCurrentUser();
  const userGroups = currentUser.groups.map((g) => g.groupName);

  const handleCreateKnowledgeBase = () => {
    if (kbName.trim()) {
      const newKB = {
        id: Math.max(...knowledgeBases.map((kb) => kb.id), 0) + 1,
        name: kbName,
        description: kbDescription,
        dataSources: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        groups: kbGroups,
      };
      addKnowledgeBase(newKB);
      setKbName("");
      setKbDescription("");
      setKbGroups([]);
      setShowCreateKB(false);
      setSelectedKnowledgeBase(newKB.id);
    }
  };

  if (selectedKnowledgeBase) {
    const kb = knowledgeBases.find((kb) => kb.id === selectedKnowledgeBase);
    if (kb) {
      return (
        <>
          {renderGroupFilter && renderGroupFilter({ isDetailView: true })}
          <KnowledgeBaseDetail
            knowledgeBase={kb}
            dashboards={dashboards}
            agents={agents}
            onBack={() => setSelectedKnowledgeBase(null)}
            onDelete={() => {
              deleteKnowledgeBase(kb.id);
              setSelectedKnowledgeBase(null);
            }}
            onRemoveDataSource={(dataSourceId) =>
              removeDataSourceFromKnowledgeBase(kb.id, dataSourceId)
            }
            onUpdateDataSource={(updatedDataSource) =>
              updateDataSourceInKnowledgeBase(kb.id, updatedDataSource)
            }
            onUpdateKnowledgeBase={(updatedKB) => {
              updateKnowledgeBase(updatedKB);
            }}
          />
        </>
      );
    }
  }

  const accessibleKBs = knowledgeBases.filter((kb) => {
    const userHasAccess =
      kb.groups?.length === 0 ||
      currentUser.isSystemAdmin ||
      kb.groups?.some((g) =>
        currentUser.groups.some((ug) => ug.groupName === g)
      );
    if (!userHasAccess) return false;
    if (selectedGroups && selectedGroups.length > 0) {
      return kb.groups?.some((g) => selectedGroups.includes(g));
    }
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      {renderGroupFilter && renderGroupFilter({ isDetailView: false })}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {t("knowledgeBases")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t("organizeDataSources")}
          </p>
        </div>
        <Button
          onClick={() => setShowCreateKB(true)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus size={18} />
          Add Knowledge Base
        </Button>
      </div>

      {showCreateKB && (
        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Knowledge Base Name
            </label>
            <input
              type="text"
              value={kbName}
              onChange={(e) => setKbName(e.target.value)}
              placeholder="e.g., Sales Analytics, HR Documents"
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description
            </label>
            <textarea
              value={kbDescription}
              onChange={(e) => setKbDescription(e.target.value)}
              placeholder="Brief description of this knowledge base..."
              rows={2}
              className="w-full px-4 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Groups
            </label>
            <div className="flex flex-wrap gap-2 mb-4">
              {userGroups.map((group) => (
                <button
                  type="button"
                  key={group}
                  className={`px-3 py-1 rounded border text-xs ${
                    kbGroups.includes(group)
                      ? "bg-blue-600 text-white border-blue-700"
                      : "bg-muted text-foreground border-border"
                  }`}
                  onClick={() => {
                    setKbGroups((prev) =>
                      prev.includes(group)
                        ? prev.filter((g) => g !== group)
                        : [...prev, group]
                    );
                  }}
                >
                  {tGroup(group)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowCreateKB(false)}>
              {t("cancel")}
            </Button>
            <Button onClick={handleCreateKnowledgeBase}>
              {t("create")} {t("knowledgeBase")}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {accessibleKBs.map((kb) => (
          <div
            key={kb.id}
            className="bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition-colors cursor-pointer group"
            onClick={() => setSelectedKnowledgeBase(kb.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <FolderOpen className="text-primary" size={20} />
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {tKnowledge(kb.name)}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {tKnowledge(kb.description)}
                    </p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {kb.groups?.map((g) => (
                        <span
                          key={g}
                          className="text-2xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full"
                        >
                          {tGroup(g)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                  {kb.dataSources.length} {t("sources").replace(":", "")}
                </span>
                <ChevronRight
                  size={18}
                  className="text-muted-foreground group-hover:text-primary transition-colors"
                />
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              {t("create")} {tTime(kb.createdAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
