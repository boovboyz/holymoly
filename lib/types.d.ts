import { DataSource, KnowledgeBase } from "./store/query-store";

export type ViewType = "query" | "dashboard" | "agents" | "knowledge" | "admin";

export type Language =
  | "English"
  | "Spanish"
  | "French"
  | "German"
  | "Chinese"
  | "Japanese"
  | "Portuguese"
  | "Hindi";

interface Group {
  groupId: number;
  groupName: string;
  role: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  isSystemAdmin: boolean;
  groups: Group[];
}

export type ChartType = "pie" | "bar" | "line";

export interface MonitoringChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timestamp: Date;
}

type VersionableEntity =
  | Dashboard
  | Widget
  | Agent
  | KnowledgeBase
  | KnowledgeItem
  | DataSource;

type EntityType =
  | "dashboard"
  | "widget"
  | "agent"
  | "knowledge_base"
  | "data_source"
  | "knowledge_item";

type ScheduleType = "interval" | "daily" | "weekly" | "monthly";

export interface Agent {
  id: number;
  name: string;
  description: string;
  query: string;
  schedule: string;
  scheduleType?: ScheduleType;
  scheduleConfig?: {
    type: ScheduleType;
    intervalValue?: string;
    intervalUnit?: "minutes" | "hours";
    dailyTimes?: string[];
    weeklyDays?: string[];
    weeklyTime?: string;
    weeklyFrequency?: string;
    monthlyType?: "date" | "day";
    monthlyDate?: string;
    monthlyWeek?: "first" | "second" | "third" | "fourth" | "last";
    monthlyDay?: string;
    monthlyTime?: string;
    monthlyFrequency?: string;
  };
  time?: string;
  monitoring?: boolean;
  monitoringMetrics?: string;
  monitoringAnomalies?: string;
  alerting?: boolean;
  alertThreshold?: string;
  reconciliation?: boolean;
  deliveryChannels?: string[];
  alertEmails?: string[];
  status: "active" | "paused";
  lastRun: string;
  nextRun: string;
  groups: string[]; // Group labels for access control
  sources?: {
    dataSources: { name: string; type: string; description: string }[];
    knowledgeItems: { name: string; description: string }[];
  };
}

export interface Widget {
  id: number;
  title: string;
  chartType: ChartType;
  data: any;
  userQuery: string;
  createdAt: string;
  sources?: {
    dataSources: { name: string; type: string; description: string }[];
    knowledgeItems: { name: string; description: string }[];
  };
}

export interface Dashboard {
  id: number;
  name: string;
  description: string;
  widgets: Widget[];
  createdAt: string;
  updatedAt: string;
  groups: string[];
}

export interface KnowledgeItem {
  id: number;
  title: string;
  description: string;
  category: string;
  tags: string[];
  createdAt: string;
  groups: string[]; // Group labels for access control
}

export type LogAction =
  | "query_made"
  | "dashboard_created"
  | "dashboard_updated"
  | "dashboard_deleted"
  | "widget_created"
  | "widget_updated"
  | "widget_deleted"
  | "agent_created"
  | "agent_updated"
  | "agent_deleted"
  | "knowledge_base_created"
  | "knowledge_base_updated"
  | "knowledge_base_deleted"
  | "knowledge_item_created"
  | "knowledge_item_updated"
  | "knowledge_item_deleted"
  | "data_source_created"
  | "data_source_updated"
  | "data_source_deleted";

export type ResourceType =
  | "query"
  | "dashboard"
  | "widget"
  | "agent"
  | "knowledge_base"
  | "knowledge_item"
  | "data_source";

export interface ActivityLog {
  id: number;
  action: LogAction;
  user: string;
  timestamp: string;
  resourceType: ResourceType;
  resourceId?: number | string;
  resourceName?: string;
  changes?: Record<string, any>;
  details?: string;
  ipAddress?: string;
}

// Output log for agent actions (emails/messages sent)
export interface AgentOutputLog {
  id: string;
  agentId: number;
  type: "email" | "message" | "webhook" | string;
  to: string | string[];
  timestamp: string;
  content: string;
  subject?: string;
  status?: "sent" | "failed" | "pending";
}

export interface Version<T> {
  versionId: string;
  entityId: number | string;
  entityType:
    | "dashboard"
    | "widget"
    | "agent"
    | "knowledge_base"
    | "data_source"
    | "knowledge_item";
  data: T;
  createdAt: string;
  createdBy: string;
  changeDescription?: string;
  changes?: Record<
    string,
    {
      old: any;
      new: any;
    }
  >;
  isCurrentVersion: boolean;
  versionNumber: number;
}

export interface VersionHistory {
  entityId: number | string;
  entityType:
    | "dashboard"
    | "widget"
    | "agent"
    | "knowledge_base"
    | "data_source"
    | "knowledge_item";
  versions: Version<any>[];
  currentVersionId: string;
}
