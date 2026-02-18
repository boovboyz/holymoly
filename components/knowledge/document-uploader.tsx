"use client";

import type React from "react";

import { useState } from "react";
import { Upload, X, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryStore } from "@/lib/store/query-store";

interface DocumentUploaderProps {
  onClose: () => void;
}

export function DocumentUploader({ onClose }: DocumentUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingSteps, setProcessingSteps] = useState<string[]>([]);
  const { addDataSource } = useQueryStore();

  const allowedTypes = [
    "application/pdf",
    "text/plain",
    "text/csv",
    "text/markdown",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.currentTarget.files;
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles).filter((file) =>
        allowedTypes.includes(file.type)
      );
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const simulateRAGPipeline = async () => {
    const steps = [
      "Parsing document...",
      "Chunking content...",
      "Enriching metadata...",
      "Creating embeddings...",
      "Indexing vectors...",
    ];
    for (const step of steps) {
      setProcessingSteps((prev) => [...prev, step]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setProcessingSteps([]);

    await simulateRAGPipeline();

    for (const file of files) {
      const fileType =
        file.type === "application/pdf"
          ? "pdf"
          : file.type === "text/plain"
          ? "txt"
          : file.type === "text/csv"
          ? "csv"
          : file.type === "text/markdown"
          ? "markdown"
          : "docx";

      const mockChunks = [
        {
          id: `chunk-${Date.now()}-1`,
          content:
            "This is the first chunk of your document containing key information and context...",
          metadata: {
            chunkIndex: 0,
            documentId: Date.now(),
            createdAt: new Date().toISOString(),
          },
        },
        {
          id: `chunk-${Date.now()}-2`,
          content:
            "This is the second chunk with additional details and related insights...",
          metadata: {
            chunkIndex: 1,
            documentId: Date.now(),
            createdAt: new Date().toISOString(),
          },
        },
      ];

      const newDataSource = {
        id: Date.now() + Math.random(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        type: "document" as const,
        status: "connected" as const,
        description: `Document: ${file.name}`,
        fileType: fileType as "pdf" | "docx" | "txt" | "csv" | "markdown",
        fileSize: file.size / (1024 * 1024),
        chunks: mockChunks,
        embeddingModel: "text-embedding-3-small",
        vectorStoreStatus: "indexed" as const,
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
          Upload Documents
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
                id="file-input"
                accept=".pdf,.txt,.csv,.md,.docx"
                multiple
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <Upload
                  className="mx-auto mb-3 text-muted-foreground"
                  size={32}
                />
                <p className="text-foreground font-medium">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PDF, TXT, CSV, MD, or DOCX - Multiple files supported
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
              Processing {files.length} Document{files.length !== 1 ? "s" : ""}
            </div>
            <div className="space-y-2">
              {processingSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="text-xs text-muted-foreground flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {step}
                </div>
              ))}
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
              Upload & Index ({files.length})
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
