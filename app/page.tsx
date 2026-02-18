"use client";

import type { ViewType } from "@/lib/types";

import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { QueryInterface } from "@/components/query/query-interface";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { AgentBuilder } from "@/components/agents/agent-builder";
import { KnowledgeBase } from "@/components/knowledge/knowledge-base";
import { AdminPanel } from "@/components/admin/admin-panel";

// Ensure placeholder output logs are loaded
import "@/lib/output-log-placeholders";

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewType>("query");

  useEffect(() => {
    localStorage.removeItem("conversationId");
  }, []);

  return (
    <MainLayout currentView={currentView} onViewChange={setCurrentView}>
      {currentView === "query" && <QueryInterface />}
      {currentView === "dashboard" && <DashboardView />}
      {currentView === "agents" && <AgentBuilder />}
      {currentView === "knowledge" && <KnowledgeBase />}
      {currentView === "admin" && <AdminPanel />}
    </MainLayout>
  );
}
