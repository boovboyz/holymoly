"use client";

import type React from "react";

import { useState } from "react";
import {
  X,
  Upload,
  CheckCircle2,
  ArrowRight,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryStore } from "@/lib/store/query-store";

interface JsonUploaderProps {
  onClose: () => void;
}

export function JsonUploader({ onClose }: JsonUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedRecords, setProcessedRecords] = useState<number>(0);
  const { addDataSource } = useQueryStore();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.currentTarget.files;
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles).filter(
        (f) => f.type === "application/json"
      );
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const simulateProcessing = async () => {
    setIsProcessing(true);
    for (const file of files) {
      for (let i = 0; i <= 100; i += 20) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProcessedRecords(i);
      }

      const mockRecordCount = Math.floor(Math.random() * 50000) + 10000;

      const newDataSource = {
        id: Date.now() + Math.random(),
        name: file.name.replace(".json", ""),
        type: "json" as const,
        status: "connected" as const,
        description: `JSON data from ${file.name} - Parsed, chunked, enriched, and indexed for analysis`,
        recordCount: mockRecordCount,
        jsonSchema: {
          type: "object",
          properties: {
            id: { type: "string" },
            timestamp: { type: "string" },
            event: { type: "string" },
            metadata: { type: "object" },
          },
        },
        createdAt: "Just now",
        groups: [],
      };

      addDataSource(newDataSource);
    }
    setIsProcessing(false);
    onClose();
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          Upload JSON Data
        </h3>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {!isProcessing ? (
          <>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
                id="json-upload"
                multiple
              />
              <label htmlFor="json-upload" className="cursor-pointer block">
                <Upload
                  className="mx-auto mb-2 text-muted-foreground"
                  size={32}
                />
                <p className="font-medium text-foreground">
                  Drop your JSON files here
                </p>
                <p className="text-sm text-muted-foreground">
                  or click to browse - Multiple files supported
                </p>
              </label>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Selected Files ({files.length})
                </p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-background p-3 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-green-600" />
                        <span className="text-sm text-foreground">
                          {file.name}
                        </span>
                      </div>
                      <button
                        onClick={() => removeFile(idx)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                Processing JSON data...
              </span>
              <span className="text-sm text-muted-foreground">
                {processedRecords}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-300"
                style={{ width: `${processedRecords}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isProcessing}>
          Cancel
        </Button>
        <Button
          onClick={simulateProcessing}
          disabled={files.length === 0 || isProcessing}
          className="gap-2"
        >
          {isProcessing ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Upload size={16} />
              Upload & Process ({files.length})
              <ArrowRight size={16} />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
