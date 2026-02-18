import type {
  EntityType,
  Version,
  VersionHistory,
  VersionableEntity,
} from "@/lib/types";

import { Logger } from "@/lib/logging";

export class VersionManager {
  private static versionHistories: Map<string, VersionHistory> = new Map();

  static createVersion<T extends VersionableEntity>(
    entity: T,
    entityId: number | string,
    entityType: EntityType,
    options: {
      user?: string;
      changeDescription?: string;
      previousVersion?: T;
    } = {}
  ): Version<T> {
    const historyKey = `${entityType}:${entityId}`;
    const history = this.versionHistories.get(historyKey);

    const versionNumber = history ? history.versions.length + 1 : 1;
    const versionId = `${entityType}:${entityId}:v${versionNumber}:${Date.now()}`;

    let changes: Record<string, { old: any; new: any }> = {};
    if (options.previousVersion) {
      changes = this.calculateChanges(options.previousVersion, entity);
    }

    const version: Version<T> = {
      versionId,
      entityId,
      entityType,
      data: JSON.parse(JSON.stringify(entity)),
      createdAt: new Date().toISOString(),
      createdBy: options.user || "system",
      changeDescription: options.changeDescription,
      changes: Object.keys(changes).length > 0 ? changes : undefined,
      isCurrentVersion: true,
      versionNumber,
    };

    // Mark previous versions as non-current
    if (history) {
      history.versions = history.versions.map((v) => ({
        ...v,
        isCurrentVersion: false,
      }));
      history.versions.push(version);
      history.currentVersionId = versionId;
    } else {
      const newHistory: VersionHistory = {
        entityId,
        entityType,
        versions: [version],
        currentVersionId: versionId,
      };
      this.versionHistories.set(historyKey, newHistory);
    }

    // Placeholder storage solution
    this.saveToLocalStorage();

    Logger.createLog("data_source_updated", entityType, {
      user: options.user || "system",
      resourceId: entityId,
      resourceName: (entity as any).name || `${entityType} #${entityId}`,
      details: `Version ${versionNumber} created${
        options.changeDescription ? `: ${options.changeDescription}` : ""
      }`,
      changes: changes,
    });

    return version;
  }

  static getVersionHistory(
    entityId: number | string,
    entityType: EntityType
  ): VersionHistory | null {
    const historyKey = `${entityType}:${entityId}`;
    return this.versionHistories.get(historyKey) || null;
  }

  static getAllVersions(
    entityId: number | string,
    entityType: EntityType
  ): Version<any>[] {
    const history = this.getVersionHistory(entityId, entityType);
    return history
      ? [...history.versions].sort((a, b) => b.versionNumber - a.versionNumber)
      : [];
  }

  static getVersion(
    entityId: number | string,
    entityType: EntityType,
    versionId: string
  ): Version<any> | null {
    const history = this.getVersionHistory(entityId, entityType);
    if (!history) return null;
    return history.versions.find((v) => v.versionId === versionId) || null;
  }

  static switchToVersion(
    entityId: number | string,
    entityType: EntityType,
    versionId: string,
    user: string = "system"
  ): Version<any> | null {
    const historyKey = `${entityType}:${entityId}`;
    const history = this.versionHistories.get(historyKey);
    if (!history) return null;

    const targetVersion = history.versions.find(
      (v) => v.versionId === versionId
    );
    if (!targetVersion) return null;

    // Create a new version that represents restoring to this version
    const restoredVersion = this.createVersion(
      targetVersion.data,
      entityId,
      entityType,
      {
        user,
        changeDescription: `Restored to version ${targetVersion.versionNumber}`,
      }
    );

    Logger.createLog("data_source_updated", entityType, {
      user,
      resourceId: entityId,
      resourceName:
        (targetVersion.data as any).name || `${entityType} #${entityId}`,
      details: `Switched to version ${targetVersion.versionNumber}`,
    });

    return restoredVersion;
  }

  static compareVersions(
    version1: Version<any>,
    version2: Version<any>
  ): Record<string, { old: any; new: any }> {
    return this.calculateChanges(version1.data, version2.data);
  }

  private static calculateChanges(
    oldData: any,
    newData: any
  ): Record<string, { old: any; new: any }> {
    const changes: Record<string, { old: any; new: any }> = {};

    const allKeys = new Set([
      ...Object.keys(oldData || {}),
      ...Object.keys(newData || {}),
    ]);

    for (const key of allKeys) {
      const oldValue = oldData?.[key];
      const newValue = newData?.[key];

      if (typeof oldValue === "object" && typeof newValue === "object") {
        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          changes[key] = { old: oldValue, new: newValue };
        }
      } else if (oldValue !== newValue) {
        changes[key] = { old: oldValue, new: newValue };
      }
    }

    return changes;
  }

  static deleteVersionHistory(
    entityId: number | string,
    entityType: EntityType
  ): void {
    const historyKey = `${entityType}:${entityId}`;
    this.versionHistories.delete(historyKey);
    this.saveToLocalStorage();
  }

  static getStatistics(): {
    totalEntities: number;
    totalVersions: number;
    entitiesByType: Record<string, number>;
  } {
    let totalVersions = 0;
    const entitiesByType: Record<string, number> = {};

    for (const [_, history] of this.versionHistories) {
      totalVersions += history.versions.length;
      entitiesByType[history.entityType] =
        (entitiesByType[history.entityType] || 0) + 1;
    }

    return {
      totalEntities: this.versionHistories.size,
      totalVersions,
      entitiesByType,
    };
  }

  private static saveToLocalStorage(): void {
    try {
      if (typeof window !== "undefined") {
        const data = Array.from(this.versionHistories.entries());
        localStorage.setItem("version_histories", JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to save version histories to localStorage:", error);
    }
  }

  private static loadFromLocalStorage(): void {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("version_histories");
        if (stored) {
          const data = JSON.parse(stored);
          this.versionHistories = new Map(data);
        }
      }
    } catch (error) {
      console.error(
        "Failed to load version histories from localStorage:",
        error
      );
    }
  }

  static initialize(): void {
    this.loadFromLocalStorage();
  }
}

if (typeof window !== "undefined") {
  VersionManager.initialize();
}
