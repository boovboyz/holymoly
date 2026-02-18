import { create } from "zustand";
import type { Agent, Widget, Dashboard, Language } from "@/lib/types";
import { Logger } from "@/lib/logging";
import { VersionManager } from "@/lib/versioning";

export interface Message {
  type: "user" | "assistant";
  content: string;
  data?: any;
  userQuery?: string;
  selectedDataSources?: number[];
  language?: Language;
  suggestedQuestions?: string[];
}

export interface DocumentChunk {
  id: string;
  content: string;
  metadata: {
    chunkIndex: number;
    pageNumber?: number;
    documentId: number;
    createdAt: string;
  };
  embedding?: number[];
}

export interface DataSource {
  id: number;
  name: string;
  type: "sql" | "json" | "document" | "csv" | "xlsx" | "image" | "video";
  status: "connected" | "disconnected" | "error";
  description: string;
  createdAt: string;
  dbType?: "postgresql" | "mysql" | "mongodb";
  host?: string;
  port?: number;
  database?: string;
  tables?: string[];
  jsonSchema?: Record<string, any>;
  recordCount?: number;
  fileType?:
  | "pdf"
  | "docx"
  | "txt"
  | "csv"
  | "markdown"
  | "xlsx"
  | "jpg"
  | "png"
  | "gif"
  | "webp"
  | "svg"
  | "bmp"
  | "tiff"
  | "heic"
  | "heif"
  | "mp4"
  | "mov"
  | "avi"
  | "mkv"
  | "webm"
  | "flv"
  | "3gp"
  | "wmv";
  fileSize?: number;
  columns?: string[];
  chunks?: DocumentChunk[];
  embeddingModel?: string;
  vectorStoreStatus?: "indexing" | "indexed" | "failed";
  imageWidth?: number;
  imageHeight?: number;
  imageTags?: string[];
  videoDuration?: number;
  videoResolution?: string;
  videoFrameRate?: number;
  videoCodec?: string;
  videoScenes?: string[];
  groups: string[]; // Group labels for access control
}

export interface KnowledgeBase {
  id: number;
  name: string;
  description: string;
  dataSources: DataSource[];
  createdAt: string;
  updatedAt: string;
  groups: string[]; // Group labels for access control
}

interface QueryStore {
  updateDataSource: (dataSource: DataSource) => void;
  messages: Message[];
  agents: Agent[];
  dashboards: Dashboard[];
  dataSources: DataSource[];
  knowledgeBases: KnowledgeBase[];
  selectedDataSourceIds: number[];
  addMessage: (message: Message) => void;
  clearMessages: () => void;
  addAgent: (agent: Agent) => void;
  updateAgent: (agent: Agent) => void;
  toggleAgent: (id: number) => void;
  deleteAgent: (id: number) => void;
  addDashboard: (dashboard: Dashboard) => void;
  updateDashboard: (dashboard: Dashboard) => void;
  addWidgetToDashboard: (dashboardId: number, widget: Widget) => void;
  updateWidget: (dashboardId: number, widget: Widget) => void;
  removeDashboardWidget: (dashboardId: number, widgetId: number) => void;
  deleteDashboard: (id: number) => void;
  addKnowledgeBase: (knowledgeBase: KnowledgeBase) => void;
  updateKnowledgeBase: (knowledgeBase: KnowledgeBase) => void;
  deleteKnowledgeBase: (id: number) => void;
  addDataSourceToKnowledgeBase: (knowledgeBaseId: number, dataSource: DataSource) => void;
  removeDataSourceFromKnowledgeBase: (knowledgeBaseId: number, dataSourceId: number) => void;
  updateDataSourceInKnowledgeBase: (knowledgeBaseId: number, dataSource: DataSource) => void;
  addDataSource: (dataSource: DataSource) => void;
  removeDataSource: (id: number) => void;
  setSelectedDataSources: (ids: number[]) => void;
  updateDataSourceStatus: (id: number, status: "connected" | "disconnected" | "error") => void;
  updateDocumentChunks: (id: number, chunks: DocumentChunk[]) => void;
  updateVectorStoreStatus: (id: number, status: "indexing" | "indexed" | "failed") => void;

  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useQueryStore = create<QueryStore>((set) => ({
  updateDataSource: (dataSource) =>
    set((state) => {
      const oldDS = state.dataSources.find((ds) => ds.id === dataSource.id);
      if (oldDS) {
        if (oldDS.name !== dataSource.name || oldDS.description !== dataSource.description) {
          VersionManager.createVersion(dataSource, dataSource.id, "data_source", {
            user: "current_user",
            changeDescription: "Data source updated (name/description)",
            previousVersion: oldDS,
          });
          Logger.createLog("data_source_updated", "data_source", {
            user: "current_user",
            resourceId: dataSource.id,
            resourceName: dataSource.name,
            changes: {
              name: { old: oldDS.name, new: dataSource.name },
              description: {
                old: oldDS.description,
                new: dataSource.description,
              },
            },
          });
        }
      }
      return {
        dataSources: state.dataSources.map((ds) =>
          ds.id === dataSource.id ? { ...ds, ...dataSource } : ds,
        ),
      };
    }),
  updateKnowledgeBase: (knowledgeBase) =>
    set((state) => {
      const oldKB = state.knowledgeBases.find((kb) => kb.id === knowledgeBase.id);
      if (oldKB) {
        // Only create a new version if name or description changed
        if (oldKB.name !== knowledgeBase.name || oldKB.description !== knowledgeBase.description) {
          VersionManager.createVersion(knowledgeBase, knowledgeBase.id, "knowledge_base", {
            user: "current_user",
            changeDescription: "Knowledge base updated (name/description)",
            previousVersion: oldKB,
          });
          Logger.createLog("knowledge_base_updated", "knowledge_base", {
            user: "current_user",
            resourceId: knowledgeBase.id,
            resourceName: knowledgeBase.name,
            changes: {
              name: { old: oldKB.name, new: knowledgeBase.name },
              description: {
                old: oldKB.description,
                new: knowledgeBase.description,
              },
            },
          });
        }
      }
      return {
        knowledgeBases: state.knowledgeBases.map((kb) =>
          kb.id === knowledgeBase.id
            ? { ...kb, ...knowledgeBase, updatedAt: new Date().toISOString() }
            : kb,
        ),
      };
    }),
  messages: [],
  agents: [
    {
      id: 1,
      name: "Daily Sales Report",
      description: "Generates daily sales summary and sends email",
      query: "Show me daily sales by region",
      schedule: "daily",
      time: "09:00",
      monitoring: true,
      monitoringMetrics: "Daily revenue, regional sales, top products",
      monitoringAnomalies: "Sudden drops >20%, spikes >50%",
      alerting: true,
      alertThreshold: "10%",
      reconciliation: true,
      deliveryChannels: ["email"],
      status: "active",
      lastRun: "2 hours ago",
      nextRun: "Today at 9:00 AM",
      scheduleType: "daily",
      scheduleConfig: {
        type: "daily",
        dailyTimes: ["09:00"],
      },
      groups: ["Engineering", "Sales"],
      sources: {
        dataSources: [
          {
            name: "PostgreSQL Prod DB",
            type: "sql",
            description: "Main PostgreSQL database with sales and customer data",
          },
        ],
        knowledgeItems: [
          {
            name: "Q3 Revenue Report",
            description: "Knowledge item: Q3 revenue analysis",
          },
        ],
      },
    },
    {
      id: 2,
      name: "Customer Churn Alert",
      description: "Identifies at-risk customers and creates alerts",
      query: "Identify customers with declining engagement",
      schedule: "6",
      monitoring: true,
      monitoringMetrics: "Customer engagement score, login frequency, activity level",
      monitoringAnomalies: "Engagement drop >30%, no activity for 7 days",
      alerting: true,
      alertThreshold: "5%",
      reconciliation: false,
      deliveryChannels: ["slack"],
      status: "active",
      lastRun: "30 minutes ago",
      nextRun: "In 5 hours",
      scheduleType: "interval",
      scheduleConfig: {
        type: "interval",
        intervalValue: "6",
        intervalUnit: "hours",
      },
      groups: ["Sales"],
      sources: {
        dataSources: [
          {
            name: "Event Logs (JSON)",
            type: "json",
            description: "User behavior and interaction events",
          },
        ],
        knowledgeItems: [
          {
            name: "Customer Segments",
            description: "Knowledge item: Customer segmentation",
          },
        ],
      },
    },
  ],
  dashboards: [
    {
      id: 1,
      name: "Sales Overview",
      description: "Key sales metrics and trends",
      widgets: [
        {
          id: 1,
          title: "Quarterly Revenue",
          chartType: "bar",
          data: {
            chartType: "bar",
            title: "Quarterly Revenue",
            values: [45000, 52000, 48000, 61000],
          },
          userQuery: "Show quarterly revenue",
          createdAt: new Date().toISOString(),
          sources: {
            dataSources: [
              {
                name: "PostgreSQL Prod DB",
                type: "sql",
                description: "Main PostgreSQL database with sales and customer data",
              },
            ],
            knowledgeItems: [
              {
                name: "Q3 Revenue Report",
                description: "Knowledge item: Q3 revenue analysis",
              },
            ],
          },
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      groups: ["Engineering"],
    },
    {
      id: 2,
      name: "Customer Analytics",
      description: "Customer behavior and segments",
      widgets: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      groups: ["HR"],
    },
  ],
  dataSources: [
    {
      id: 1,
      name: "PostgreSQL Prod DB",
      type: "sql",
      status: "connected",
      description: "Main PostgreSQL database with sales and customer data",
      dbType: "postgresql",
      host: "prod-db.example.com",
      port: 5432,
      database: "analytics",
      tables: ["sales", "customers", "products", "orders"],
      createdAt: "1 month ago",
      groups: ["Engineering"],
    },
    {
      id: 2,
      name: "Event Logs (JSON)",
      type: "json",
      status: "connected",
      description: "User behavior and interaction events",
      recordCount: 15000,
      createdAt: "2 weeks ago",
      groups: ["Sales"],
    },
    {
      id: 3,
      name: "Company Policies & Guidelines",
      type: "document",
      status: "connected",
      description: "HR policies, business guidelines, and operational documents",
      fileType: "pdf",
      fileSize: 2.5,
      embeddingModel: "text-embedding-3-small",
      vectorStoreStatus: "indexed",
      chunks: [
        {
          id: "chunk-1",
          content:
            "Company vacation policy: Employees are entitled to 20 days of paid vacation per year...",
          metadata: {
            chunkIndex: 0,
            pageNumber: 1,
            documentId: 3,
            createdAt: "1 week ago",
          },
        },
      ],
      createdAt: "1 week ago",
      groups: ["HR"],
    },
  ],
  knowledgeBases: [
    {
      id: 1,
      name: "Production Analytics",
      description: "Main analytics database with sales, customer, and product data",
      dataSources: [
        {
          id: 1,
          name: "PostgreSQL Prod DB",
          type: "sql",
          status: "connected",
          description: "Main PostgreSQL database with sales and customer data",
          dbType: "postgresql",
          host: "prod-db.example.com",
          port: 5432,
          database: "analytics",
          tables: ["sales", "customers", "products", "orders"],
          createdAt: "1 month ago",
          groups: ["Engineering"],
        },
      ],
      createdAt: "1 month ago",
      updatedAt: "1 month ago",
      groups: ["Engineering"],
    },
    {
      id: 2,
      name: "Event & Behavior Data",
      description: "User events, interactions, and behavior logs",
      dataSources: [
        {
          id: 2,
          name: "Event Logs (JSON)",
          type: "json",
          status: "connected",
          description: "User behavior and interaction events",
          recordCount: 15000,
          createdAt: "2 weeks ago",
          groups: ["Sales"],
        },
      ],
      createdAt: "2 weeks ago",
      updatedAt: "2 weeks ago",
      groups: ["Sales"],
    },
    {
      id: 3,
      name: "Documents & Policies",
      description: "HR policies, business guidelines, and operational documents",
      dataSources: [
        {
          id: 3,
          name: "Company Policies & Guidelines",
          type: "document",
          status: "connected",
          description: "HR policies, business guidelines, and operational documents",
          fileType: "pdf",
          fileSize: 2.5,
          embeddingModel: "text-embedding-3-small",
          vectorStoreStatus: "indexed",
          chunks: [
            {
              id: "chunk-1",
              content:
                "Company vacation policy: Employees are entitled to 20 days of paid vacation per year...",
              metadata: {
                chunkIndex: 0,
                pageNumber: 1,
                documentId: 3,
                createdAt: "1 week ago",
              },
            },
          ],
          createdAt: "1 week ago",
          groups: ["HR"],
        },
      ],
      createdAt: "1 week ago",
      updatedAt: "1 week ago",
      groups: ["HR"],
    },
    {
      id: 4,
      name: "Spreadsheet Data",
      description: "Sales data and financial reports in spreadsheet format",
      dataSources: [
        {
          id: 4,
          name: "Sales Data",
          type: "csv",
          status: "connected",
          description: "CSV file with sales data",
          fileType: "csv",
          fileSize: 1.2,
          columns: ["date", "region", "sales"],
          createdAt: "1 week ago",
          groups: ["Sales"],
        },
        {
          id: 5,
          name: "Financial Reports",
          type: "xlsx",
          status: "connected",
          description: "Excel file with financial reports",
          fileType: "xlsx",
          fileSize: 3.0,
          columns: ["year", "quarter", "revenue"],
          createdAt: "2 weeks ago",
          groups: ["Engineering"],
        },
      ],
      createdAt: "1 week ago",
      updatedAt: "1 week ago",
      groups: ["Engineering", "Sales"],
    },
  ],
  selectedDataSourceIds: [1],
  language: "English",
  setLanguage: (lang) => set({ language: lang }),
  addMessage: (message) =>
    set((state) => {
      if (message.type === "user") {
        Logger.createLog("query_made", "query", {
          user: "current_user",
          resourceName: message.content.substring(0, 100),
          details: message.content,
        });
      }
      return {
        messages: [...state.messages, message],
      };
    }),
  clearMessages: () => set({ messages: [] }),
  addAgent: (agent) =>
    set((state) => {
      VersionManager.createVersion(agent, agent.id, "agent", {
        user: "current_user",
        changeDescription: "Agent created",
      });
      Logger.createLog("agent_created", "agent", {
        user: "current_user",
        resourceId: agent.id,
        resourceName: agent.name,
        changes: agent,
      });
      return {
        agents: [...state.agents, agent],
      };
    }),
  updateAgent: (agent) =>
    set((state) => {
      const oldAgent = state.agents.find((a) => a.id === agent.id);
      if (oldAgent) {
        VersionManager.createVersion(agent, agent.id, "agent", {
          user: "current_user",
          changeDescription: "Agent updated",
          previousVersion: oldAgent,
        });
      }
      Logger.createLog("agent_updated", "agent", {
        user: "current_user",
        resourceId: agent.id,
        resourceName: agent.name,
        changes: agent,
      });
      return {
        agents: state.agents.map((a) => (a.id === agent.id ? agent : a)),
      };
    }),
  toggleAgent: (id) =>
    set((state) => {
      const agent = state.agents.find((a) => a.id === id);
      const newStatus = agent?.status === "active" ? "paused" : "active";
      if (agent) {
        const updatedAgent: Agent = { ...agent, status: newStatus };
        VersionManager.createVersion(updatedAgent, agent.id, "agent", {
          user: "current_user",
          changeDescription: `Agent status changed from ${agent?.status} to ${newStatus}`,
          previousVersion: agent,
        });
      }
      Logger.createLog("agent_updated", "agent", {
        user: "current_user",
        resourceId: id,
        resourceName: agent?.name,
        details: `Agent status changed from ${agent?.status} to ${newStatus}`,
      });
      return {
        agents: state.agents.map((agent) =>
          agent.id === id
            ? {
              ...agent,
              status: agent.status === "active" ? "paused" : "active",
            }
            : agent,
        ),
      };
    }),
  deleteAgent: async (id) => {
    try {
      await fetch(`/api/agents/${id}`, { method: "DELETE" });
      set((state) => {
        const agent = state.agents.find((a) => a.id === id);
        Logger.createLog("agent_deleted", "agent", {
          user: "current_user",
          resourceId: id,
          resourceName: agent?.name,
        });
        return {
          agents: state.agents.filter((agent) => agent.id !== id),
        };
      });
    } catch (error) {
      console.error("Failed to delete agent:", error);
    }
  },
  addDashboard: (dashboard) =>
    set((state) => {
      VersionManager.createVersion(dashboard, dashboard.id, "dashboard", {
        user: "current_user",
        changeDescription: "Dashboard created",
      });
      Logger.createLog("dashboard_created", "dashboard", {
        user: "current_user",
        resourceId: dashboard.id,
        resourceName: dashboard.name,
        changes: dashboard,
      });
      return {
        dashboards: [...state.dashboards, dashboard],
      };
    }),
  updateDashboard: (dashboard) =>
    set((state) => {
      const oldDashboard = state.dashboards.find((d) => d.id === dashboard.id);
      if (oldDashboard) {
        VersionManager.createVersion(dashboard, dashboard.id, "dashboard", {
          user: "current_user",
          changeDescription: "Dashboard updated",
          previousVersion: oldDashboard,
        });
      }
      Logger.createLog("dashboard_updated", "dashboard", {
        user: "current_user",
        resourceId: dashboard.id,
        resourceName: dashboard.name,
        changes: dashboard,
      });
      return {
        dashboards: state.dashboards.map((d) => (d.id === dashboard.id ? dashboard : d)),
      };
    }),
  addWidgetToDashboard: (dashboardId, widget) =>
    set((state) => {
      const dashboard = state.dashboards.find((d) => d.id === dashboardId);
      const updatedDashboard = dashboard
        ? {
          ...dashboard,
          widgets: [...dashboard.widgets, widget],
          updatedAt: new Date().toISOString(),
        }
        : dashboard;

      // Create version for widget
      VersionManager.createVersion(widget, widget.id, "widget", {
        user: "current_user",
        changeDescription: `Widget created and added to dashboard ${dashboardId}`,
      });

      // Create version for dashboard
      if (updatedDashboard) {
        VersionManager.createVersion(updatedDashboard, dashboardId, "dashboard", {
          user: "current_user",
          changeDescription: `Widget "${widget.title}" added`,
        });
      }

      Logger.createLog("widget_created", "widget", {
        user: "current_user",
        resourceId: widget.id,
        resourceName: widget.title,
        details: `Added to dashboard ${dashboardId}`,
        changes: widget,
      });

      return {
        dashboards: state.dashboards.map((dashboard) =>
          dashboard.id === dashboardId
            ? {
              ...dashboard,
              widgets: [...dashboard.widgets, widget],
              updatedAt: new Date().toISOString(),
            }
            : dashboard,
        ),
      };
    }),
  updateWidget: (dashboardId, widget) =>
    set((state) => {
      const dashboard = state.dashboards.find((d) => d.id === dashboardId);
      const oldWidget = dashboard?.widgets.find((w) => w.id === widget.id);

      // Create version for widget
      if (oldWidget) {
        VersionManager.createVersion(widget, widget.id, "widget", {
          user: "current_user",
          changeDescription: "Widget updated",
          previousVersion: oldWidget,
        });
      }

      // Create version for dashboard
      const updatedDashboard = dashboard
        ? {
          ...dashboard,
          widgets: dashboard.widgets.map((w) => (w.id === widget.id ? widget : w)),
          updatedAt: new Date().toISOString(),
        }
        : dashboard;

      if (updatedDashboard) {
        VersionManager.createVersion(updatedDashboard, dashboardId, "dashboard", {
          user: "current_user",
          changeDescription: `Widget "${widget.title}" updated`,
        });
      }

      Logger.createLog("widget_updated", "widget", {
        user: "current_user",
        resourceId: widget.id,
        resourceName: widget.title,
        changes: widget,
      });

      return {
        dashboards: state.dashboards.map((dashboard) =>
          dashboard.id === dashboardId
            ? {
              ...dashboard,
              widgets: dashboard.widgets.map((w) => (w.id === widget.id ? widget : w)),
              updatedAt: new Date().toISOString(),
            }
            : dashboard,
        ),
      };
    }),
  removeDashboardWidget: (dashboardId, widgetId) =>
    set((state) => {
      const dashboard = state.dashboards.find((d) => d.id === dashboardId);
      const widget = dashboard?.widgets.find((w) => w.id === widgetId);

      Logger.createLog("widget_deleted", "widget", {
        user: "current_user",
        resourceId: widgetId,
        resourceName: widget?.title,
        details: `Removed from dashboard ${dashboardId}`,
      });

      // Update dashboard state and create version
      const updatedDashboards = state.dashboards.map((dashboard) =>
        dashboard.id === dashboardId
          ? {
            ...dashboard,
            widgets: dashboard.widgets.filter((w) => w.id !== widgetId),
            updatedAt: new Date().toISOString(),
          }
          : dashboard,
      );

      // Create version for dashboard with removed widget
      const updatedDashboard = updatedDashboards.find((d) => d.id === dashboardId);
      if (updatedDashboard) {
        VersionManager.createVersion(updatedDashboard, dashboardId, "dashboard", {
          user: "current_user",
          changeDescription: `Widget "${widget?.title}" removed`,
        });
      }

      return {
        dashboards: updatedDashboards,
      };
    }),
  deleteDashboard: (id) =>
    set((state) => {
      const dashboard = state.dashboards.find((d) => d.id === id);
      Logger.createLog("dashboard_deleted", "dashboard", {
        user: "current_user",
        resourceId: id,
        resourceName: dashboard?.name,
      });
      return {
        dashboards: state.dashboards.filter((d) => d.id !== id),
      };
    }),
  addDataSource: (dataSource) =>
    set((state) => {
      VersionManager.createVersion(dataSource, dataSource.id, "data_source", {
        user: "current_user",
        changeDescription: "Data source created",
      });
      Logger.createLog("data_source_created", "data_source", {
        user: "current_user",
        resourceId: dataSource.id,
        resourceName: dataSource.name,
        changes: { type: dataSource.type, status: dataSource.status },
      });
      return {
        dataSources: [...state.dataSources, dataSource],
      };
    }),
  removeDataSource: (id) =>
    set((state) => {
      const dataSource = state.dataSources.find((ds) => ds.id === id);
      Logger.createLog("data_source_deleted", "data_source", {
        user: "current_user",
        resourceId: id,
        resourceName: dataSource?.name,
      });
      return {
        dataSources: state.dataSources.filter((ds) => ds.id !== id),
      };
    }),
  setSelectedDataSources: (ids) =>
    set({
      selectedDataSourceIds: ids,
    }),
  updateDataSourceStatus: (id, status) =>
    set((state) => {
      const dataSource = state.dataSources.find((ds) => ds.id === id);
      if (dataSource) {
        const updatedDataSource = { ...dataSource, status };
        VersionManager.createVersion(updatedDataSource, id, "data_source", {
          user: "current_user",
          changeDescription: `Status changed to ${status}`,
          previousVersion: dataSource,
        });
      }
      Logger.createLog("data_source_updated", "data_source", {
        user: "current_user",
        resourceId: id,
        resourceName: dataSource?.name,
        details: `Status changed to ${status}`,
      });
      return {
        dataSources: state.dataSources.map((ds) => (ds.id === id ? { ...ds, status } : ds)),
      };
    }),
  updateDocumentChunks: (id, chunks) =>
    set((state) => {
      const dataSource = state.dataSources.find((ds) => ds.id === id);
      if (dataSource && dataSource.type === "document") {
        const updatedDataSource = { ...dataSource, chunks };
        VersionManager.createVersion(updatedDataSource, id, "data_source", {
          user: "current_user",
          changeDescription: `Updated ${chunks.length} document chunks`,
          previousVersion: dataSource,
        });
      }
      Logger.createLog("data_source_updated", "data_source", {
        user: "current_user",
        resourceId: id,
        details: `Updated ${chunks.length} document chunks`,
      });
      return {
        dataSources: state.dataSources.map((ds) =>
          ds.id === id && ds.type === "document" ? { ...ds, chunks } : ds,
        ),
      };
    }),
  updateVectorStoreStatus: (id, status) =>
    set((state) => {
      const dataSource = state.dataSources.find((ds) => ds.id === id);
      if (dataSource && dataSource.type === "document") {
        const updatedDataSource = { ...dataSource, vectorStoreStatus: status };
        VersionManager.createVersion(updatedDataSource, id, "data_source", {
          user: "current_user",
          changeDescription: `Vector store status changed to ${status}`,
          previousVersion: dataSource,
        });
      }
      Logger.createLog("data_source_updated", "data_source", {
        user: "current_user",
        resourceId: id,
        resourceName: dataSource?.name,
        details: `Vector store status changed to ${status}`,
      });
      return {
        dataSources: state.dataSources.map((ds) =>
          ds.id === id && ds.type === "document" ? { ...ds, vectorStoreStatus: status } : ds,
        ),
      };
    }),
  addKnowledgeBase: (knowledgeBase) =>
    set((state) => {
      VersionManager.createVersion(knowledgeBase, knowledgeBase.id, "knowledge_base", {
        user: "current_user",
        changeDescription: "Knowledge base created",
      });
      Logger.createLog("knowledge_base_created", "knowledge_base", {
        user: "current_user",
        resourceId: knowledgeBase.id,
        resourceName: knowledgeBase.name,
        changes: knowledgeBase,
      });
      return {
        knowledgeBases: [...state.knowledgeBases, knowledgeBase],
      };
    }),
  deleteKnowledgeBase: (id) =>
    set((state) => {
      const kb = state.knowledgeBases.find((kb) => kb.id === id);
      Logger.createLog("knowledge_base_deleted", "knowledge_base", {
        user: "current_user",
        resourceId: id,
        resourceName: kb?.name,
      });
      return {
        knowledgeBases: state.knowledgeBases.filter((kb) => kb.id !== id),
      };
    }),
  addDataSourceToKnowledgeBase: (knowledgeBaseId, dataSource) =>
    set((state) => {
      const kb = state.knowledgeBases.find((kb) => kb.id === knowledgeBaseId);
      if (kb) {
        VersionManager.createVersion(kb, knowledgeBaseId, "knowledge_base", {
          user: "current_user",
          changeDescription: `Added data source ${dataSource.name}`,
          previousVersion: kb,
        });
      }
      Logger.createLog("knowledge_item_created", "knowledge_item", {
        user: "current_user",
        resourceId: dataSource.id,
        resourceName: dataSource.name,
        details: `Added to knowledge base ${kb?.name}`,
      });
      return {
        knowledgeBases: state.knowledgeBases.map((kb) =>
          kb.id === knowledgeBaseId
            ? {
              ...kb,
              dataSources: [...kb.dataSources, dataSource],
              updatedAt: new Date().toISOString(),
            }
            : kb,
        ),
      };
    }),
  removeDataSourceFromKnowledgeBase: (knowledgeBaseId, dataSourceId) =>
    set((state) => {
      const kb = state.knowledgeBases.find((kb) => kb.id === knowledgeBaseId);
      const ds = kb?.dataSources.find((ds) => ds.id === dataSourceId);
      if (kb) {
        VersionManager.createVersion(kb, knowledgeBaseId, "knowledge_base", {
          user: "current_user",
          changeDescription: `Removed data source ${ds?.name}`,
          previousVersion: kb,
        });
      }
      Logger.createLog("knowledge_item_deleted", "knowledge_item", {
        user: "current_user",
        resourceId: dataSourceId,
        resourceName: ds?.name,
        details: `Removed from knowledge base ${kb?.name}`,
      });
      return {
        knowledgeBases: state.knowledgeBases.map((kb) =>
          kb.id === knowledgeBaseId
            ? {
              ...kb,
              dataSources: kb.dataSources.filter((ds) => ds.id !== dataSourceId),
              updatedAt: new Date().toISOString(),
            }
            : kb,
        ),
      };
    }),
  updateDataSourceInKnowledgeBase: (knowledgeBaseId, dataSource) =>
    set((state) => {
      const kb = state.knowledgeBases.find((kb) => kb.id === knowledgeBaseId);
      if (kb) {
        VersionManager.createVersion(kb, knowledgeBaseId, "knowledge_base", {
          user: "current_user",
          changeDescription: `Updated data source ${dataSource.name}`,
          previousVersion: kb,
        });
      }
      Logger.createLog("knowledge_item_updated", "knowledge_item", {
        user: "current_user",
        resourceId: dataSource.id,
        resourceName: dataSource.name,
        changes: dataSource,
      });
      return {
        knowledgeBases: state.knowledgeBases.map((kb) =>
          kb.id === knowledgeBaseId
            ? {
              ...kb,
              dataSources: kb.dataSources.map((ds) =>
                ds.id === dataSource.id ? dataSource : ds,
              ),
              updatedAt: new Date().toISOString(),
            }
            : kb,
        ),
      };
    }),
}));
