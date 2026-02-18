"use client";

import type React from "react";

import { useState, useRef, useEffect } from "react";
import { Send, Database, Paperclip, X, FileText, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QueryResult } from "./query-result";
import { SuggestedQueries } from "./suggested-queries";
import { useQueryStore } from "@/lib/store/query-store";
import { useTranslation } from "@/lib/hooks/useTranslation";
import { callQueryAPI, executeSQL } from "@/lib/databricks";

export function QueryInterface() {
  const { t } = useTranslation();
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [showDataSourceConfig, setShowDataSourceConfig] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    messages,
    addMessage,
    clearMessages,
    dataSources,
    selectedDataSourceIds,
    setSelectedDataSources,
    language,
    setLanguage,
  } = useQueryStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");

    // Include file names in the message context
    const fileContext =
      attachedFiles.length > 0
        ? ` [Attached files: ${attachedFiles.map((f) => f.name).join(", ")}]`
        : "";

    addMessage({
      type: "user",
      content: userMessage + fileContext,
      selectedDataSources: selectedDataSourceIds,
      language,
    });
    setIsLoading(true);
    setAttachedFiles([]);

    try {
      const result = await callQueryAPI(userMessage);
      let data;
      if (result && result.query) {
        const sqlResponse = await executeSQL(result.query);
        data = { ...sqlResponse.result, query: sqlResponse.query };
        console.log("SQL execution data:", data);
      }
      addMessage({
        type: "assistant",
        content: result.content,
        data: data,
        userQuery: userMessage,
        selectedDataSources: selectedDataSourceIds,
        language,
        suggestedQuestions: result.suggestedQuestions,
      });
    } catch (error) {
      console.error("Query failed:", error);
      addMessage({
        type: "assistant",
        content:
          "Sorry, there was an error processing your query. Please try again.",
        userQuery: userMessage,
        selectedDataSources: selectedDataSourceIds,
        language,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuery = (query: string) => {
    setInput(query);
  };

  const handleDataSourceToggle = (id: number) => {
    setSelectedDataSources(
      selectedDataSourceIds.includes(id)
        ? selectedDataSourceIds.filter((ds) => ds !== id)
        : [...selectedDataSourceIds, id]
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (idx: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Data Sources Banner */}
      <div className="border-b border-border bg-gradient-to-r from-card via-card to-primary/5">
        <div className="max-w-4xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-shrink-0">
                <Database size={15} className="text-primary" />
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Data Sources
                </span>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {dataSources.map((source) => (
                  <button
                    key={source.id}
                    onClick={() => handleDataSourceToggle(source.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${selectedDataSourceIds.includes(source.id)
                      ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                  >
                    {selectedDataSourceIds.includes(source.id) && (
                      <span className="mr-1">✓</span>
                    )}
                    {source.name}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => setShowDataSourceConfig(!showDataSourceConfig)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors flex-shrink-0 ml-3"
            >
              <Settings2 size={14} />
              Configure
            </button>
          </div>

          {/* Expandable configuration panel */}
          {showDataSourceConfig && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dataSources.map((source) => (
                  <div
                    key={source.id}
                    onClick={() => handleDataSourceToggle(source.id)}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${selectedDataSourceIds.includes(source.id)
                      ? "border-primary/50 bg-primary/5"
                      : "border-border bg-background hover:border-muted-foreground/30"
                      }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${selectedDataSourceIds.includes(source.id)
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/40"
                        }`}
                    >
                      {selectedDataSourceIds.includes(source.id) && (
                        <svg
                          width="10"
                          height="8"
                          viewBox="0 0 10 8"
                          fill="none"
                        >
                          <path
                            d="M1 4L3.5 6.5L9 1"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {source.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {source.type} · {source.description || "Data source"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                {selectedDataSourceIds.length} of {dataSources.length} sources
                selected
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="text-center max-w-2xl">
              <p className="text-muted-foreground mb-4">
                {t("welcomeDescription")}
              </p>
              <SuggestedQueries onSelect={handleSuggestedQuery} />
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-2xl">
                  <div
                    className={`${msg.type === "user"
                      ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-6 py-3"
                      : "bg-card border border-border rounded-2xl rounded-tl-sm p-6 w-full"
                      }`}
                  >
                    {msg.type === "user" ? (
                      <p className="text-sm">{msg.content}</p>
                    ) : (
                      <QueryResult
                        response={msg.content}
                        data={msg.data}
                        userQuery={msg.userQuery}
                        language={msg.language || language}
                      />
                    )}
                  </div>
                  {msg.type === "assistant" &&
                    msg.suggestedQuestions &&
                    msg.suggestedQuestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.suggestedQuestions.map(
                          (question, qIdx) => (
                            <button
                              key={qIdx}
                              onClick={() =>
                                handleSuggestedQuery(question)
                              }
                              className="px-3 py-1 text-xs bg-muted text-muted-foreground rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                              {question}
                            </button>
                          )
                        )}
                      </div>
                    )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm p-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                    <div
                      className="w-2 h-2 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    />
                    <div
                      className="w-2 h-2 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="border-t border-border bg-card p-6">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          {/* Attached files preview */}
          {attachedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {attachedFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-sm"
                >
                  <FileText size={14} className="text-primary flex-shrink-0" />
                  <span className="text-foreground text-xs truncate max-w-[150px]">
                    {file.name}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    ({(file.size / 1024).toFixed(0)}KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            {/* File upload button */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".csv,.xlsx,.xls,.json,.parquet,.txt,.pdf"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 bg-transparent border-input hover:bg-muted hover:border-primary/30 transition-all"
              title="Attach personal files"
            >
              <Paperclip size={18} className="text-muted-foreground" />
            </Button>
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("askAnything")}
                className="w-full px-4 py-3 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={isLoading || selectedDataSourceIds.length === 0}
              />
            </div>
            <Button
              type="submit"
              disabled={
                isLoading ||
                !input.trim() ||
                selectedDataSourceIds.length === 0
              }
              className="px-6 bg-primary hover:bg-primary/90"
            >
              <Send size={18} />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            💡 {t("tip")}
            {attachedFiles.length > 0 && (
              <span className="ml-2 text-primary">
                · {attachedFiles.length} file
                {attachedFiles.length > 1 ? "s" : ""} attached
              </span>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
