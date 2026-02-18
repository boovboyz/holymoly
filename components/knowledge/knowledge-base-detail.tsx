"use client";

import type { DataSource } from "@/lib/store/query-store";

import { useState } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Database,
  Upload,
  ImageIcon,
  Video,
  Edit,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { VersionHistoryModal } from "@/components/version-management/version-history-modal";
import { DatabaseConnection } from "./database-connection";
import { JsonUploader } from "./json-uploader";
import { DocumentUploader } from "./document-uploader";
import { CsvXlsxUploader } from "./csv-xlsx-uploader";
import { ImageUploader } from "./image-uploader";
import { VideoUploader } from "./video-uploader";
import { KnowledgeItemEditModal } from "./data-source-edit-modal";
import { KnowledgeBaseEditModal } from "./knowledge-base-edit-modal";
import { getCurrentUser } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface KnowledgeBaseDetailProps {
  knowledgeBase: any;
  dashboards?: any[];
  agents?: any[];
  onBack: () => void;
  onDelete: () => void;
  onRemoveDataSource: (dataSourceId: number) => void;
  onUpdateDataSource?: (dataSource: DataSource) => void;
  onUpdateKnowledgeBase?: (knowledgeBase: any) => void;
}

export function KnowledgeBaseDetail({
  knowledgeBase,
  dashboards = [],
  agents = [],
  onBack,
  onDelete,
  onRemoveDataSource,
  onUpdateDataSource,
  onUpdateKnowledgeBase,
}: KnowledgeBaseDetailProps) {
  const currentUser = getCurrentUser();
  const [showAddDataSource, setShowAddDataSource] = useState<boolean>(false);
  const [sourceType, setSourceType] = useState<
    "sql" | "json" | "document" | "csv" | "image" | "video" | null
  >(null);
  const [editingDataSource, setEditingDataSource] = useState<DataSource | null>(
    null
  );
  const [editingKnowledgeBase, setEditingKnowledgeBase] =
    useState<boolean>(false);
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);
  const { t, tKnowledge, tDataSource } = useTranslation();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-foreground">
            {tKnowledge(knowledgeBase.name)}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {tKnowledge(knowledgeBase.description)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowVersionHistory(true)}
            className="p-2 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors"
            title="View version history"
          >
            <History size={18} />
          </button>
          <button
            onClick={() => setEditingKnowledgeBase(true)}
            className="p-2 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors"
          >
            <Edit size={18} />
          </button>
          <Button variant="destructive" onClick={onDelete}>
            <Trash2 size={16} className="mr-2" />
            {t("delete")}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Data Sources</h3>
        <Button
          onClick={() => setShowAddDataSource(true)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus size={18} />
          Add Data Source
        </Button>
      </div>

      {showAddDataSource && sourceType === null ? (
        <div className="grid grid-cols-4 md:grid-cols-6 gap-4 max-w-6xl">
          <button
            onClick={() => setSourceType("sql")}
            className="p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
          >
            <Database className="mb-2 text-blue-600" size={24} />
            <h3 className="font-semibold text-foreground">SQL Database</h3>
            <p className="text-xs text-muted-foreground mt-1">
              PostgreSQL, MySQL, MongoDB
            </p>
          </button>
          <button
            onClick={() => setSourceType("json")}
            className="p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
          >
            <Upload className="mb-2 text-green-600" size={24} />
            <h3 className="font-semibold text-foreground">JSON Data</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Upload JSON files
            </p>
          </button>
          <button
            onClick={() => setSourceType("csv")}
            className="p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
          >
            <Upload className="mb-2 text-orange-600" size={24} />
            <h3 className="font-semibold text-foreground">CSV & XLSX</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Spreadsheet files
            </p>
          </button>
          <button
            onClick={() => setSourceType("document")}
            className="p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
          >
            <FileText className="mb-2 text-purple-600" size={24} />
            <h3 className="font-semibold text-foreground">Documents</h3>
            <p className="text-xs text-muted-foreground mt-1">
              PDF, DOCX, TXT, MD
            </p>
          </button>
          <button
            onClick={() => setSourceType("image")}
            className="p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
          >
            <ImageIcon className="mb-2 text-pink-600" size={24} />
            <h3 className="font-semibold text-foreground">Images</h3>
            <p className="text-xs text-muted-foreground mt-1">
              JPG, PNG, GIF, WebP
            </p>
          </button>
          <button
            onClick={() => setSourceType("video")}
            className="p-6 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
          >
            <Video className="mb-2 text-cyan-600" size={24} />
            <h3 className="font-semibold text-foreground">Videos</h3>
            <p className="text-xs text-muted-foreground mt-1">
              MP4, MOV, AVI, MKV
            </p>
          </button>
        </div>
      ) : showAddDataSource && sourceType === "sql" ? (
        <DatabaseConnection
          onClose={() => {
            setShowAddDataSource(false);
            setSourceType(null);
          }}
        />
      ) : showAddDataSource && sourceType === "json" ? (
        <JsonUploader
          onClose={() => {
            setShowAddDataSource(false);
            setSourceType(null);
          }}
        />
      ) : showAddDataSource && sourceType === "csv" ? (
        <CsvXlsxUploader
          onClose={() => {
            setShowAddDataSource(false);
            setSourceType(null);
          }}
        />
      ) : showAddDataSource && sourceType === "document" ? (
        <DocumentUploader
          onClose={() => {
            setShowAddDataSource(false);
            setSourceType(null);
          }}
        />
      ) : showAddDataSource && sourceType === "image" ? (
        <ImageUploader
          onClose={() => {
            setShowAddDataSource(false);
            setSourceType(null);
          }}
        />
      ) : showAddDataSource && sourceType === "video" ? (
        <VideoUploader
          onClose={() => {
            setShowAddDataSource(false);
            setSourceType(null);
          }}
        />
      ) : null}

      <div className="space-y-3">
        {knowledgeBase.dataSources
          .filter(
            (source: DataSource) =>
              !source.groups?.length ||
              currentUser.isSystemAdmin ||
              source.groups?.some((g) =>
                currentUser.groups.some((ug) => ug.groupName === g)
              )
          )
          .map((source: DataSource) => {
            // Find widgets and agents referencing this data source
            const referencingWidgets = dashboards.flatMap((d) =>
              d.widgets
                .filter((w: any) =>
                  w.sources?.dataSources?.some(
                    (ds: any) => ds.name === source.name
                  )
                )
                .map((w: any) => ({ ...w, dashboardName: d.name }))
            );
            const referencingAgents = agents.filter((a: any) =>
              a.sources?.dataSources?.some((ds: any) => ds.name === source.name)
            );
            return (
              <div
                key={source.id}
                className="bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      {source.type === "sql" ? (
                        <Database className="text-blue-600" size={20} />
                      ) : source.type === "json" ? (
                        <Upload className="text-green-600" size={20} />
                      ) : source.type === "csv" || source.type === "xlsx" ? (
                        <Upload className="text-orange-600" size={20} />
                      ) : source.type === "image" ? (
                        <ImageIcon className="text-pink-600" size={20} />
                      ) : source.type === "video" ? (
                        <Video className="text-cyan-600" size={20} />
                      ) : (
                        <FileText className="text-purple-600" size={20} />
                      )}
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {tDataSource(source.name)}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {tDataSource(source.description)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingDataSource(source)}
                      className="p-2 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className={`p-2 rounded transition-colors ${
                        source.status === "connected"
                          ? "text-green-600 hover:bg-green-500/10"
                          : "text-amber-600 hover:bg-amber-500/10"
                      }`}
                      title={
                        source.status === "connected"
                          ? "Connected"
                          : "Disconnected"
                      }
                    >
                      {source.status === "connected" ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <AlertCircle size={18} />
                      )}
                    </button>
                    <button
                      onClick={() => onRemoveDataSource(source.id)}
                      className="p-2 hover:bg-background rounded text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                    {source.type === "sql"
                      ? source.dbType
                      : source.type === "json"
                      ? "JSON"
                      : source.type === "csv"
                      ? "CSV"
                      : source.type === "xlsx"
                      ? "XLSX"
                      : source.type === "image"
                      ? source.fileType?.toUpperCase()
                      : source.type === "video"
                      ? source.fileType?.toUpperCase()
                      : source.fileType}
                  </span>
                  {source.type === "sql" && source.tables && (
                    <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                      {source.tables.length} tables
                    </span>
                  )}
                  {source.type === "json" && source.recordCount && (
                    <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                      {source.recordCount.toLocaleString()} records
                    </span>
                  )}
                  {(source.type === "csv" || source.type === "xlsx") &&
                    source.recordCount && (
                      <>
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                          {source.recordCount.toLocaleString()} rows
                        </span>
                        {source.columns && (
                          <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                            {source.columns.length} columns
                          </span>
                        )}
                      </>
                    )}
                  {source.type === "document" && source.chunks && (
                    <>
                      <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                        {source.chunks.length} chunks
                      </span>
                      <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                        {source.fileSize?.toFixed(2)} MB
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          source.vectorStoreStatus === "indexed"
                            ? "bg-green-500/10 text-green-700"
                            : source.vectorStoreStatus === "indexing"
                            ? "bg-amber-500/10 text-amber-700"
                            : "bg-red-500/10 text-red-700"
                        }`}
                      >
                        {source.vectorStoreStatus === "indexed"
                          ? "✓ Indexed"
                          : source.vectorStoreStatus === "indexing"
                          ? "Indexing..."
                          : "Failed"}
                      </span>
                    </>
                  )}
                  {source.type === "image" && (
                    <>
                      {source.imageWidth && source.imageHeight && (
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                          {source.imageWidth}x{source.imageHeight}
                        </span>
                      )}
                      {source.fileSize && (
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                          {source.fileSize.toFixed(2)} MB
                        </span>
                      )}
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          source.vectorStoreStatus === "indexed"
                            ? "bg-green-500/10 text-green-700"
                            : source.vectorStoreStatus === "indexing"
                            ? "bg-amber-500/10 text-amber-700"
                            : "bg-red-500/10 text-red-700"
                        }`}
                      >
                        {source.vectorStoreStatus === "indexed"
                          ? "✓ Indexed"
                          : source.vectorStoreStatus === "indexing"
                          ? "Indexing..."
                          : "Failed"}
                      </span>
                    </>
                  )}
                  {source.type === "video" && (
                    <>
                      {source.videoDuration && (
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                          {Math.floor(source.videoDuration / 60)}:
                          {(source.videoDuration % 60)
                            .toString()
                            .padStart(2, "0")}
                        </span>
                      )}
                      {source.videoResolution && (
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                          {source.videoResolution}
                        </span>
                      )}
                      {source.fileSize && (
                        <span className="bg-muted text-muted-foreground px-2 py-1 rounded">
                          {source.fileSize.toFixed(2)} MB
                        </span>
                      )}
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          source.vectorStoreStatus === "indexed"
                            ? "bg-green-500/10 text-green-700"
                            : source.vectorStoreStatus === "indexing"
                            ? "bg-amber-500/10 text-amber-700"
                            : "bg-red-500/10 text-red-700"
                        }`}
                      >
                        {source.vectorStoreStatus === "indexed"
                          ? "✓ Indexed"
                          : source.vectorStoreStatus === "indexing"
                          ? "Indexing..."
                          : "Failed"}
                      </span>
                    </>
                  )}
                  <span className="bg-muted text-muted-foreground px-2 py-1 rounded ml-auto">
                    {source.createdAt}
                  </span>
                </div>
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-foreground mb-1">
                    Used In Widgets & Agents
                  </h4>
                  {referencingWidgets.length > 0 ||
                  referencingAgents.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {referencingWidgets.map((widget) => (
                        <div
                          key={widget.id}
                          className="flex flex-col items-start p-2 border rounded bg-muted/40 min-w-[140px] max-w-xs"
                        >
                          <span className="text-xs text-muted-foreground">
                            Widget
                          </span>
                          <span className="text-foreground text-xs">
                            {widget.title}
                          </span>
                        </div>
                      ))}
                      {referencingAgents.map((agent) => (
                        <div
                          key={agent.id}
                          className="flex flex-col items-start p-2 border rounded bg-muted/40 min-w-[140px] max-w-xs"
                        >
                          <span className="text-xs text-muted-foreground">
                            Agent
                          </span>
                          <span className="text-foreground text-xs">
                            {agent.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-muted-foreground text-xs">
                      No widgets or agents use this data source yet.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
      </div>

      {editingDataSource && (
        <KnowledgeItemEditModal
          dataSource={editingDataSource}
          onClose={() => setEditingDataSource(null)}
          onSave={(updatedDataSource) => {
            if (onUpdateDataSource) {
              onUpdateDataSource(updatedDataSource);
            }
            setEditingDataSource(null);
          }}
        />
      )}

      {editingKnowledgeBase && (
        <KnowledgeBaseEditModal
          knowledgeBase={knowledgeBase}
          onClose={() => setEditingKnowledgeBase(false)}
          onSave={(updatedKnowledgeBase) => {
            if (onUpdateKnowledgeBase) {
              onUpdateKnowledgeBase(updatedKnowledgeBase);
            }
            setEditingKnowledgeBase(false);
          }}
        />
      )}

      <VersionHistoryModal
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        entityId={knowledgeBase.id}
        entityType="knowledge_base"
        entityName={knowledgeBase.name}
        onRestore={(version) => {
          if (onUpdateKnowledgeBase) {
            onUpdateKnowledgeBase(version.data);
          }
          setShowVersionHistory(false);
        }}
      />
    </div>
  );
}
