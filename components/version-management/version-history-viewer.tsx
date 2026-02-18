"use client";

import type { EntityType, Version } from "@/lib/types";

import { useState } from "react";
import { RotateCcw, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VersionManager } from "@/lib/versioning";
import { VersionComparison } from "./version-comparison";
import { ResourcePreview } from "./resource-preview";
import { formatDate } from "@/lib/utils";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface VersionHistoryViewerProps {
  entityId: number | string;
  entityType: EntityType;
  onRestore?: (version: Version<any>) => void;
}

export function VersionHistoryViewer({
  entityId,
  entityType,
  onRestore,
}: VersionHistoryViewerProps) {
  const { t } = useTranslation();
  const [inCompareMode, setInCompareMode] = useState<boolean>(false);
  const [selectedForComparison, setSelectedForComparison] = useState<
    Version<any>[] | []
  >([]);
  const [prevSelection, setPrevSelection] = useState<Version<any> | null>(null);

  const versions = VersionManager.getAllVersions(entityId, entityType);
  const history = VersionManager.getVersionHistory(entityId, entityType);

  if (!history || versions.length === 0) {
    return (
      <Card className="p-8 text-center text-muted-foreground">
        <p>{t("noVersionHistory")}</p>
      </Card>
    );
  }

  const currentVersion = versions.find((v) => v.isCurrentVersion);

  const handleRestore = (version: Version<any>) => {
    const restored = VersionManager.switchToVersion(
      entityId,
      entityType,
      version.versionId,
      "current_user"
    );
    if (restored && onRestore) {
      onRestore(restored);
    }
  };

  const handleCompare = (version: Version<any>) => {
    if (selectedForComparison.length === 0) {
      setSelectedForComparison([version]);
      setPrevSelection(version);
    } else if (selectedForComparison.length === 1) {
      if (selectedForComparison[0].versionId === version.versionId) {
        setSelectedForComparison([]);
      } else {
        setSelectedForComparison([selectedForComparison[0], version]);
        setPrevSelection(version);
        setInCompareMode(true);
      }
    } else {
      if (selectedForComparison[0].versionId === version.versionId) {
        setSelectedForComparison([selectedForComparison[1]]);
        setInCompareMode(false);
      } else if (selectedForComparison[1].versionId === version.versionId) {
        setSelectedForComparison([selectedForComparison[0]]);
        setInCompareMode(false);
      } else {
        if (prevSelection?.versionId === selectedForComparison[0].versionId) {
          setSelectedForComparison([selectedForComparison[0], version]);
        } else {
          setSelectedForComparison([version, selectedForComparison[1]]);
        }
        setPrevSelection(version);
      }
    }
  };

  return (
    <div className="space-y-6 w-full max-w-[96vw] mx-auto">
      {/* Main Layout: Timeline on left, Comparison on right */}
      {inCompareMode && selectedForComparison.length === 2 ? (
        <div className="w-full">
          <VersionComparison
            version1={selectedForComparison[0]}
            version2={selectedForComparison[1]}
            entityType={entityType}
            title={t("comparingVersions")
              .replace("{0}", String(selectedForComparison[0].versionNumber))
              .replace("{1}", String(selectedForComparison[1].versionNumber))}
            onDeselectVersion={(which) => {
              if (which === 1) {
                setSelectedForComparison([selectedForComparison[1]]);
                setInCompareMode(false);
              } else if (which === 2) {
                setSelectedForComparison([selectedForComparison[0]]);
                setInCompareMode(false);
              }
            }}
            onRestoreVersion={(version) => handleRestore(version)}
          />
        </div>
      ) : (
        <div className="flex justify-between">
          {/* Version Timeline */}
          <div className="space-y-3 pr-2">
            {versions.map((version, index) => {
              const isCurrent = version.isCurrentVersion;
              const isSelectedForComparison =
                selectedForComparison[0]?.versionId === version.versionId ||
                selectedForComparison[1]?.versionId === version.versionId;
              return (
                <Card
                  key={version.versionId}
                  className={`p-4 ${
                    isCurrent ? "border-green-200 bg-green-50" : ""
                  } ${
                    isSelectedForComparison ? "border-blue-200 bg-blue-50" : ""
                  }`}
                >
                  <div className="space-y-4">
                    {/* Version Header */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="font-semibold text-foreground">
                          {t("version")} {version.versionNumber}
                        </div>
                        {isCurrent && (
                          <Badge className="bg-green-100 text-green-800">
                            {t("current")}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {formatDate(version.createdAt)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {t("by")} {version.createdBy}
                      </div>
                      {version.changeDescription && (
                        <div className="text-sm text-foreground mt-2">
                          {version.changeDescription}
                        </div>
                      )}
                    </div>
                    {/* Version Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant={
                          isSelectedForComparison ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => handleCompare(version)}
                        className="flex items-center gap-2"
                      >
                        <Eye size={16} />
                        {isSelectedForComparison ? t("deselect") : t("select")}
                      </Button>
                      {!isCurrent && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            handleRestore(version);
                          }}
                          className="flex items-center gap-2"
                        >
                          <RotateCcw size={16} />
                          {t("restore")}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
          {/* Preview in Comparison View (single selection) */}
          <div className="pr-2 flex-grow">
            {selectedForComparison.length === 1 ? (
              <Card className="p-8">
                <h4 className="font-medium text-foreground text-lg">
                  {t("version")} {selectedForComparison[0].versionNumber}
                </h4>
                <ResourcePreview
                  data={selectedForComparison[0].data}
                  entityType={entityType}
                />
                <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                  <div className="space-y-2">
                    <div className="font-bold text-blue-900">
                      {t("version")} {selectedForComparison[0].versionNumber}
                    </div>
                    <div className="text-xs text-blue-800 space-y-1">
                      <div>
                        <span className="font-medium">{t("created")}:</span>{" "}
                        {formatDate(selectedForComparison[0].createdAt)}
                      </div>
                      <div>
                        <span className="font-medium">{t("by")}:</span>{" "}
                        {selectedForComparison[0].createdBy}
                      </div>
                      {selectedForComparison[0].changeDescription && (
                        <div className="mt-2 p-2 bg-blue-100 rounded">
                          <span className="font-medium">{t("change")}:</span>{" "}
                          {selectedForComparison[0].changeDescription}
                        </div>
                      )}
                    </div>
                    {selectedForComparison[0].isCurrentVersion && (
                      <Badge className="mt-2 bg-green-100 text-green-800">
                        {t("current")}
                      </Badge>
                    )}
                  </div>
                </Card>
                <div className="flex justify-end">
                  {!selectedForComparison[0].isCurrentVersion && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        handleRestore(selectedForComparison[0]);
                      }}
                      className="flex items-center gap-2"
                    >
                      <RotateCcw size={16} />
                      {t("restore")}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => setSelectedForComparison([])}
                  >
                    {t("deselect")}
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-8 text-center text-muted-foreground h-50 flex justify-center items-center">
                <div>
                  <p className="font-medium mb-2">
                    {t("selectVersionToPreview")}
                  </p>
                  <p className="text-xs">{t("clickSelectToStart")}</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Statistics */}
      <Card className="p-4 bg-muted">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-foreground">
              {t("totalVersions")}:
            </span>{" "}
            <span className="text-muted-foreground">{versions.length}</span>
          </div>
          <div>
            <span className="font-medium text-foreground">
              {t("currentVersion")}:
            </span>{" "}
            <span className="text-muted-foreground">
              v{currentVersion?.versionNumber || "N/A"}
            </span>
          </div>
          <div>
            <span className="font-medium text-foreground">{t("created")}:</span>{" "}
            <span className="text-muted-foreground">
              {versions[versions.length - 1]?.createdAt
                ? new Date(
                    versions[versions.length - 1].createdAt
                  ).toLocaleDateString()
                : "N/A"}
            </span>
          </div>
          <div>
            <span className="font-medium text-foreground">
              {t("lastUpdated")}:
            </span>{" "}
            <span className="text-muted-foreground">
              {currentVersion?.createdAt
                ? new Date(currentVersion.createdAt).toLocaleDateString()
                : "N/A"}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
