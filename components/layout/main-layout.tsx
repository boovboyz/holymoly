"use client";

import type React from "react";
import type { ViewType } from "@/lib/types";

import { Sidebar } from "./sidebar";
import { Header } from "./header";

interface MainLayoutProps {
  children: React.ReactNode;
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function MainLayout({
  children,
  currentView,
  onViewChange,
}: MainLayoutProps) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentView={currentView} onViewChange={onViewChange} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
