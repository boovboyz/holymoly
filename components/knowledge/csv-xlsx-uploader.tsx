"use client";

import type React from "react";

import { useState } from "react";
import { Upload, X, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryStore } from "@/lib/store/query-store";

interface CsvXlsxUploaderProps {
  onClose: () => void;
}

export function CsvXlsxUploader({ onClose }: CsvXlsxUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const { addDataSource } = useQueryStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.currentTarget.files;
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles).filter(
        (file) =>
          file.type === "text/csv" ||
          file.name.endsWith(".xlsx") ||
          file.name.endsWith(".xls")
      );
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);

    for (const file of files) {
      const fileType =
        file.name.endsWith(".xlsx") || file.name.endsWith(".xls")
          ? "xlsx"
          : "csv";

      const mockRecordCount = Math.floor(Math.random() * 100000) + 1000;
      const mockColumns = ["ID", "Name", "Email", "Date", "Value", "Status"];

      const newDataSource = {
        id: Date.now() + Math.random(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        type: fileType as "csv" | "xlsx",
        status: "connected" as const,
        description: `${fileType.toUpperCase()} file: ${file.name}`,
        fileSize: file.size / (1024 * 1024),
        columns: mockColumns,
        recordCount: mockRecordCount,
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
          Upload CSV & XLSX Files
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
                onChange={handleFileChange}
                className="hidden"
                id="csv-xlsx-input"
                accept=".csv,.xlsx,.xls"
                multiple
              />
              <label htmlFor="csv-xlsx-input" className="cursor-pointer">
                <Upload
                  className="mx-auto mb-3 text-muted-foreground"
                  size={32}
                />
                <p className="text-foreground font-medium">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  CSV or XLSX - Multiple files supported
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
                      <span className="text-sm text-foreground">
                        {file.name}
                      </span>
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
          <div className="bg-background rounded-lg p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Loader2 size={16} className="animate-spin" />
              Processing {files.length} File{files.length !== 1 ? "s" : ""}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isProcessing}>
          Cancel
        </Button>
        <Button
          onClick={handleUpload}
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
              Upload Files ({files.length})
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
