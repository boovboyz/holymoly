"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getCurrentUser } from "@/lib/utils";
import { useQueryStore } from "@/lib/store/query-store";

interface KnowledgeBaseEditModalProps {
  knowledgeBase: any;
  onClose: () => void;
  onSave: (knowledgeBase: any) => void;
}

export function KnowledgeBaseEditModal({
  knowledgeBase,
  onClose,
  onSave,
}: KnowledgeBaseEditModalProps) {
  const [formData, setFormData] = useState({
    name: knowledgeBase.name,
    description: knowledgeBase.description,
  });
  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  const [selectedGroups, setSelectedGroups] = useState<string[]>(
    knowledgeBase.groups || []
  );
  const { updateKnowledgeBase } = useQueryStore();

  const handleGroupToggle = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Please enter a name");
      return;
    }
    const updatedKnowledgeBase = {
      ...knowledgeBase,
      name: formData.name,
      description: formData.description,
      groups: selectedGroups,
    };
    updateKnowledgeBase(updatedKnowledgeBase);
    onSave(updatedKnowledgeBase);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-md p-6 my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            Edit Knowledge Base
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-background rounded transition-colors"
          >
            <X size={20} className="text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Group selection */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-2">
              Groups
            </Label>
            <div className="flex flex-wrap gap-2 mb-4">
              {userGroups.map((group) => (
                <button
                  type="button"
                  key={group}
                  className={`px-3 py-1 rounded border text-xs ${
                    selectedGroups.includes(group)
                      ? "bg-blue-600 text-white border-blue-700"
                      : "bg-muted text-foreground border-border"
                  }`}
                  onClick={() => handleGroupToggle(group)}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>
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
              placeholder="Enter knowledge base name"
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
              placeholder="Enter knowledge base description"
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
      </div>
    </div>
  );
}
