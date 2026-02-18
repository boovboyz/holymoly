"use client";

import type { DataSource } from "@/lib/store/query-store";

import { useState } from "react";
import { X, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VersionHistoryModal } from "@/components/version-management/version-history-modal";
import { useQueryStore } from "@/lib/store/query-store";

interface KnowledgeItemEditModalProps {
  dataSource: DataSource;
  onClose: () => void;
  onSave: (dataSource: DataSource) => void;
}

export function KnowledgeItemEditModal({
  dataSource,
  onClose,
  onSave,
}: KnowledgeItemEditModalProps) {
  const [formData, setFormData] = useState({
    name: dataSource.name,
    description: dataSource.description,
  });
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);
  const updateDataSource = useQueryStore((s) => s.updateDataSource);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedDataSource: DataSource = {
      ...dataSource,
      name: formData.name,
      description: formData.description,
    };
    updateDataSource(updatedDataSource);
    onSave(updatedDataSource);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-md p-6 my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            Edit Data Source
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setShowVersionHistory(true)}
              className="p-1 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
              title="View version history"
            >
              <History size={20} />
            </button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-background rounded transition-colors"
            >
              <X size={20} className="text-foreground" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label
              htmlFor="name"
              className="text-sm font-medium text-foreground"
            >
              Name
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Enter data source name"
              className="mt-1"
            />
          </div>

          <div>
            <Label
              htmlFor="description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Enter data source description"
              className="mt-1 resize-none"
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              Save Changes
            </Button>
          </div>
        </form>

        <VersionHistoryModal
          isOpen={showVersionHistory}
          onClose={() => setShowVersionHistory(false)}
          entityId={dataSource.id}
          entityType="data_source"
          entityName={dataSource.name}
          onRestore={(version) => {
            onSave(version.data);
            setShowVersionHistory(false);
          }}
        />
      </div>
    </div>
  );
}
