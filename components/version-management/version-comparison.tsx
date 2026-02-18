"use client";

import type { EntityType, Version } from "@/lib/types";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createDiff } from "@/lib/diff-utils";
import { ResourcePreview } from "./resource-preview";
import { formatDate } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface VersionComparisonProps {
  version1: Version<any>;
  version2: Version<any>;
  entityType?: EntityType;
  title?: string;
  onDeselectVersion?: (which: 1 | 2) => void;
  onRestoreVersion?: (version: Version<any>) => void;
}

export function VersionComparison({
  version1,
  version2,
  entityType,
  title,
  onDeselectVersion,
  onRestoreVersion,
}: VersionComparisonProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {title && (
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      )}

      {/* Resource Previews */}
      {entityType && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 relative">
              <div className="text-xs font-semibold text-blue-900 uppercase tracking-wide flex justify-between items-center">
                <p>
                  {t("version")} {version1.versionNumber}
                </p>
                <div className="flex justify-between gap-2">
                  {onDeselectVersion && (
                    <button
                      className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                      onClick={() => onDeselectVersion(1)}
                    >
                      {t("deselect")}
                    </button>
                  )}
                  {onRestoreVersion && (
                    <button
                      className="px-2 py-1 text-xs bg-blue-100 border border-blue-300 rounded hover:bg-blue-200 text-blue-900"
                      onClick={() => onRestoreVersion(version1)}
                    >
                      {t("restore")}
                    </button>
                  )}
                </div>
              </div>
              <ResourcePreview
                data={version1.data}
                entityType={entityType}
                compact
              />
            </div>
            <div className="space-y-2 relative">
              <div className="text-xs font-semibold text-emerald-900 uppercase tracking-wide flex justify-between items-center">
                <p>
                  {t("version")} {version2.versionNumber}
                </p>
                <div className="flex justify-between gap-2">
                  {onDeselectVersion && (
                    <button
                      className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                      onClick={() => onDeselectVersion(2)}
                    >
                      {t("deselect")}
                    </button>
                  )}
                  {onRestoreVersion && (
                    <button
                      className="px-2 py-1 text-xs bg-blue-100 border border-blue-300 rounded hover:bg-blue-200 text-blue-900"
                      onClick={() => onRestoreVersion(version2)}
                    >
                      {t("restore")}
                    </button>
                  )}
                </div>
              </div>
              <ResourcePreview
                data={version2.data}
                entityType={entityType}
                compact
              />
            </div>
          </div>
        </div>
      )}

      {/* Version Headers */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="space-y-2">
            <div className="font-bold text-blue-900">
              {t("version")} {version1.versionNumber}
            </div>
            <div className="text-xs text-blue-800 space-y-1">
              <div>
                <span className="font-medium">{t("created")}:</span>{" "}
                {formatDate(version1.createdAt)}
              </div>
              <div>
                <span className="font-medium">{t("by")}:</span>{" "}
                {version1.createdBy}
              </div>
              {version1.changeDescription && (
                <div className="mt-2 p-2 bg-blue-100 rounded">
                  <span className="font-medium">{t("change")}:</span>{" "}
                  {version1.changeDescription}
                </div>
              )}
            </div>
            {version1.isCurrentVersion && (
              <Badge className="mt-2 bg-green-100 text-green-800">
                {t("current")}
              </Badge>
            )}
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="space-y-2">
            <div className="font-bold text-blue-900">
              {t("version")} {version2.versionNumber}
            </div>
            <div className="text-xs text-blue-800 space-y-1">
              <div>
                <span className="font-medium">{t("created")}:</span>{" "}
                {formatDate(version2.createdAt)}
              </div>
              <div>
                <span className="font-medium">{t("by")}:</span>{" "}
                {version2.createdBy}
              </div>
              {version2.changeDescription && (
                <div className="mt-2 p-2 bg-blue-100 rounded">
                  <span className="font-medium">{t("change")}:</span>{" "}
                  {version2.changeDescription}
                </div>
              )}
            </div>
            {version2.isCurrentVersion && (
              <Badge className="mt-2 bg-green-100 text-green-800">
                {t("current")}
              </Badge>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
