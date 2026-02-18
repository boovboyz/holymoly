import type { AgentOutputLog } from "@/lib/types";

/**
 * Handles storage and retrieval of agent output logs (emails/messages sent)
 * Uses localStorage for persistence (can be replaced with backend API)
 */
export class AgentOutputLogManager {
  private static STORAGE_KEY = "agent_output_logs";
  private static logs: AgentOutputLog[] = [];

  static load(): void {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      this.logs = raw ? JSON.parse(raw) : [];
    }
  }

  static save(): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.logs));
    }
  }

  static getLogsForAgent(agentId: number): AgentOutputLog[] {
    this.load();
    return this.logs.filter((log) => log.agentId === agentId);
  }

  static addLog(log: AgentOutputLog): void {
    this.load();
    this.logs.push(log);
    this.save();
  }

  static addLogs(logs: AgentOutputLog[]): void {
    this.load();
    this.logs.push(...logs);
    this.save();
  }

  static getAllLogs(): AgentOutputLog[] {
    this.load();
    return this.logs;
  }
}

// Initialize logs on module load
if (typeof window !== "undefined") {
  AgentOutputLogManager.load();
}
