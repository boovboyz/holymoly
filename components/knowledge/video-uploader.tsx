"use client";

import type React from "react";

import { useState } from "react";
import { Upload, X, Loader2, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryStore } from "@/lib/store/query-store";

interface VideoUploaderProps {
  onClose: () => void;
}

export function VideoUploader({ onClose }: VideoUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingSteps, setProcessingSteps] = useState<string[]>([]);
  const { addDataSource } = useQueryStore();

  const allowedTypes = [
    "video/mp4",
    "video/mpeg",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-matroska",
    "video/webm",
    "video/x-flv",
    "video/3gpp",
    "video/x-ms-wmv",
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

  const simulateVideoProcessing = async () => {
    const steps = [
      "Analyzing video content...",
      "Extracting keyframes...",
      "Transcribing audio...",
      "Generating scene embeddings...",
      "Creating searchable metadata...",
      "Indexing in vector store...",
    ];
    for (const step of steps) {
      setProcessingSteps((prev) => [...prev, step]);
      await new Promise((resolve) => setTimeout(resolve, 900));
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setProcessingSteps([]);

    await simulateVideoProcessing();

    for (const file of files) {
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "mp4";

      const mockVideoData = {
        duration: 185,
        resolution: "1920x1080",
        frameRate: 30,
        codec: "H.264",
        scenes: ["intro", "main content", "conclusion"],
      };

      const newDataSource = {
        id: Date.now() + Math.random(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        type: "video" as const,
        status: "connected" as const,
        description: `Video: ${file.name}`,
        fileType: fileExtension as
          | "mp4"
          | "mov"
          | "avi"
          | "mkv"
          | "webm"
          | "flv"
          | "3gp"
          | "wmv",
        fileSize: file.size / (1024 * 1024),
        videoDuration: mockVideoData.duration,
        videoResolution: mockVideoData.resolution,
        videoFrameRate: mockVideoData.frameRate,
        videoCodec: mockVideoData.codec,
        videoScenes: mockVideoData.scenes,
        embeddingModel: "video-clip-vit-base",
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
        <h3 className="text-lg font-semibold text-foreground">Upload Videos</h3>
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
                id="video-file-input"
                accept=".mp4,.mov,.avi,.mkv,.webm,.flv,.3gp,.wmv"
                multiple
              />
              <label htmlFor="video-file-input" className="cursor-pointer">
                <Video
                  className="mx-auto mb-3 text-muted-foreground"
                  size={32}
                />
                <p className="text-foreground font-medium">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  MP4, MOV, AVI, MKV, WebM, FLV, 3GP, WMV - Multiple files
                  supported
                </p>
              </label>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Selected Videos ({files.length})
                </p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-background p-3 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <Video size={16} className="text-muted-foreground" />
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
              Processing {files.length} Video{files.length !== 1 ? "s" : ""}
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
