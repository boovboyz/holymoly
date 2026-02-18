"use client";

import type { EntityType, Version } from "@/lib/types";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { VersionHistoryViewer } from "./version-history-viewer";
import { useTranslation } from "@/lib/hooks/useTranslation";

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityId: number | string;
  entityType: EntityType;
  entityName?: string;
  onRestore?: (version: Version<any>) => void;
}

export function VersionHistoryModal({
  isOpen,
  onClose,
  entityId,
  entityType,
  entityName,
  onRestore,
}: VersionHistoryModalProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("versionHistory")} {entityName ? `— ${entityName}` : ""}
          </DialogTitle>
          <DialogClose asChild>
            <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">{t("close")}</span>
            </button>
          </DialogClose>
        </DialogHeader>
        <VersionHistoryViewer
          entityId={entityId}
          entityType={entityType}
          onRestore={onRestore}
        />
      </DialogContent>
    </Dialog>
  );
}
