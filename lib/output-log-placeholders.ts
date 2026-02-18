import { AgentOutputLogManager } from "./output-log";
import type { AgentOutputLog } from "./types";

// Placeholder logs for demo agents
const now = Date.now();
const logs: AgentOutputLog[] = [
  {
    id: "log-1",
    agentId: 1,
    type: "email",
    to: "sales-team@company.com",
    timestamp: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
    subject: "Daily Sales Report",
    content:
      "Attached is your daily sales summary for all regions. Total sales: $42,000. Top region: North America.",
    status: "sent",
  },
  {
    id: "log-2",
    agentId: 1,
    type: "email",
    to: "manager@company.com",
    timestamp: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
    subject: "Daily Sales Report",
    content: "Daily sales summary: $39,500. Top product: Widget Pro.",
    status: "sent",
  },
  {
    id: "log-3",
    agentId: 2,
    type: "slack",
    to: "#customer-success",
    timestamp: new Date(now - 1000 * 60 * 30).toISOString(),
    content:
      "Churn alert: 3 customers flagged as at-risk. See dashboard for details.",
    status: "sent",
  },
  {
    id: "log-4",
    agentId: 2,
    type: "slack",
    to: "#customer-success",
    timestamp: new Date(now - 1000 * 60 * 60 * 7).toISOString(),
    content:
      "Churn alert: 1 customer flagged as at-risk. No activity for 8 days.",
    status: "sent",
  },
];

// Only add if not already present (idempotent)
const existing = AgentOutputLogManager.getAllLogs();
const missing = logs.filter((l) => !existing.some((e) => e.id === l.id));
if (missing.length > 0) {
  AgentOutputLogManager.addLogs(missing);
}
