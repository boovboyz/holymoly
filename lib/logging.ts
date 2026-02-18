import type { ActivityLog, LogAction } from "@/lib/types";

export class Logger {
  private static logs: ActivityLog[] = [];
  private static nextId: number = 1;

  static createLog(
    action: LogAction,
    resourceType: ActivityLog["resourceType"],
    options: {
      user?: string;
      resourceId?: number | string;
      resourceName?: string;
      changes?: Record<string, any>;
      details?: string;
    } = {}
  ): ActivityLog {
    const log: ActivityLog = {
      id: this.nextId++,
      action,
      user: options.user || "system",
      timestamp: new Date().toISOString(),
      resourceType,
      resourceId: options.resourceId,
      resourceName: options.resourceName,
      changes: options.changes,
      details: options.details,
      ipAddress: "local",
    };

    this.logs.push(log);
    this.saveLogs();
    return log;
  }

  static getAllLogs(): ActivityLog[] {
    return [...this.logs];
  }

  static getLogsByAction(action: LogAction): ActivityLog[] {
    return this.logs.filter((log) => log.action === action);
  }

  static getLogsByResourceType(
    resourceType: ActivityLog["resourceType"]
  ): ActivityLog[] {
    return this.logs.filter((log) => log.resourceType === resourceType);
  }

  static getLogsByUser(user: string): ActivityLog[] {
    return this.logs.filter((log) => log.user === user);
  }

  static getLogsInDateRange(startDate: Date, endDate: Date): ActivityLog[] {
    return this.logs.filter((log) => {
      const logDate = new Date(log.timestamp);
      return logDate >= startDate && logDate <= endDate;
    });
  }

  static searchLogs(query: string): ActivityLog[] {
    const lowerQuery = query.toLowerCase();
    return this.logs.filter(
      (log) =>
        log.action.includes(lowerQuery) ||
        log.user.toLowerCase().includes(lowerQuery) ||
        log.resourceName?.toLowerCase().includes(lowerQuery) ||
        log.details?.toLowerCase().includes(lowerQuery) ||
        log.resourceType.includes(lowerQuery)
    );
  }

  static clearLogs(): void {
    this.logs = [];
    this.nextId = 1;
    this.saveLogs();
  }

  private static saveLogs(): void {
    // Placeholder saving to localStorage
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("activity_logs", JSON.stringify(this.logs));
      }
    } catch (error) {
      console.error("Failed to save logs to localStorage:", error);
    }
  }

  private static loadLogs(): void {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("activity_logs");
        if (stored) {
          this.logs = JSON.parse(stored);
          this.nextId = Math.max(...this.logs.map((l) => l.id), 0) + 1 || 1;
        }
      }
    } catch (error) {
      console.error("Failed to load logs from localStorage:", error);
    }
  }

  static initialize(): void {
    this.loadLogs();
  }
}

if (typeof window !== "undefined") {
  Logger.initialize();
}
