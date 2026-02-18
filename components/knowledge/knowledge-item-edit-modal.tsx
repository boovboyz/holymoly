"use client";

import type { KnowledgeItem } from "@/lib/types";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getCurrentUser } from "@/lib/utils";

interface KnowledgeItemFormModalProps {
  item?: KnowledgeItem;
  onClose: () => void;
  onSave: (item: Omit<KnowledgeItem, "id" | "createdAt">) => void;
}

export function KnowledgeItemFormModal({
  item,
  onClose,
  onSave,
}: KnowledgeItemFormModalProps) {
  const [formData, setFormData] = useState({
    title: item?.title || "",
    description: item?.description || "",
    category: item?.category || "",
    tags: item?.tags.join(", ") || "",
  });
  const user = getCurrentUser();
  const userGroups = user.groups.map((g) => g.groupName);
  const [selectedGroups, setSelectedGroups] = useState<string[]>(
    item?.groups || []
  );

  const handleGroupToggle = (group: string) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Please enter a title");
      return;
    }

    const newItem = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      groups: selectedGroups,
    };
    onSave(newItem);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-md p-6 my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            {item ? "Edit Knowledge Item" : "Add Knowledge Item"}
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
              htmlFor="title"
              className="text-sm font-medium text-foreground"
            >
              Title
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g., Revenue Definition"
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
              placeholder="Describe this knowledge item..."
              className="mt-1 resize-none"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="category"
                className="text-sm font-medium text-foreground"
              >
                Category
              </Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                placeholder="e.g., Metrics"
                className="mt-1"
              />
            </div>

            <div>
              <Label
                htmlFor="tags"
                className="text-sm font-medium text-foreground"
              >
                Tags
              </Label>
              <Input
                id="tags"
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
                placeholder="comma, separated"
                className="mt-1"
              />
            </div>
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
              {item ? "Save Changes" : "Add Item"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
