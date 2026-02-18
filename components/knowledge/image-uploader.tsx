"use client";

import type React from "react";

import { useState } from "react";
import { Upload, X, Loader2, Trash2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryStore } from "@/lib/store/query-store";

interface ImageUploaderProps {
  onClose: () => void;
}

export function ImageUploader({ onClose }: ImageUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingSteps, setProcessingSteps] = useState<string[]>([]);
  const { addDataSource } = useQueryStore();

  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    "image/bmp",
    "image/tiff",
    "image/heic",
    "image/heif",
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

  const simulateImageProcessing = async () => {
    const steps = [
      "Analyzing images...",
      "Extracting visual features...",
      "Generating image embeddings...",
      "Creating metadata...",
      "Indexing in vector store...",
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

    await simulateImageProcessing();

    for (const file of files) {
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "jpg";

      const mockImageData = {
        width: 1920,
        height: 1080,
        format: fileExtension,
        tags: ["product", "marketing", "design"],
      };

      const newDataSource = {
        id: Date.now() + Math.random(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        type: "image" as const,
        status: "connected" as const,
        description: `Image: ${file.name}`,
        fileType: fileExtension as
          | "jpg"
          | "png"
          | "gif"
          | "webp"
          | "svg"
          | "bmp"
          | "tiff"
          | "heic"
          | "heif",
        fileSize: file.size / (1024 * 1024),
        imageWidth: mockImageData.width,
        imageHeight: mockImageData.height,
        imageTags: mockImageData.tags,
        embeddingModel: "clip-vit-large-patch14",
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
        <h3 className="text-lg font-semibold text-foreground">Upload Images</h3>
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
                id="image-file-input"
                accept=".jpg,.jpeg,.png,.gif,.webp,.svg,.bmp,.tiff,.heic,.heif"
                multiple
              />
              <label htmlFor="image-file-input" className="cursor-pointer">
                <ImageIcon
                  className="mx-auto mb-3 text-muted-foreground"
                  size={32}
                />
                <p className="text-foreground font-medium">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG, GIF, WebP, SVG, BMP, TIFF, HEIC - Multiple files
                  supported
                </p>
              </label>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Selected Images ({files.length})
                </p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-background p-3 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <ImageIcon
                          size={16}
                          className="text-muted-foreground"
                        />
                        <span className="text-sm text-foreground">
                          {file.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({(file.size / (1024 * 1024)).toFixed(2)} MB)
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
          <div className="bg-background rounded-lg p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Loader2 size={16} className="animate-spin" />
              Processing {files.length} Image{files.length !== 1 ? "s" : ""}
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
