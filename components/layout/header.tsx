"use client";

import { Search, Bell, User, LogOut, Settings } from "lucide-react";
import { AccountSettingsMenu } from "./account-settings-menu";
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "@/lib/hooks/useTranslation";

export function Header() {
  const { t } = useTranslation();
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
  const [showAccountSettings, setShowAccountSettings] =
    useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    }

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  return (
    <header className="h-14 bg-card/80 backdrop-blur-md border-b border-border flex items-center justify-between px-5 sticky top-0 z-30">
      {/* Left: Sentinela brand */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <h1 className="font-bold text-xl text-foreground tracking-tight">
            Sentinela Insurance
          </h1>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5 leading-none uppercase tracking-wider">
            AI
          </span>
        </div>
      </div>

      {/* Center: Search bar */}
      <div className="flex-1 max-w-lg mx-8">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground/60"
            size={16}
          />
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-background/60 border border-input/50 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 focus:bg-background transition-all"
          />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1 relative flex-shrink-0">
        <button className="p-2 hover:bg-muted rounded-lg transition-colors relative">
          <Bell size={18} className="text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
        </button>
        <div className="w-px h-6 bg-border mx-1" />
        <button
          className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted rounded-lg transition-colors"
          onClick={() => setShowUserMenu((v) => !v)}
          aria-label="User menu"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
            <User size={14} className="text-white" />
          </div>
        </button>
        {showUserMenu && (
          <div
            ref={menuRef}
            className="absolute right-0 top-12 mt-1 w-56 bg-card border border-border rounded-xl shadow-xl shadow-black/10 z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-border bg-muted/30">
              <div className="font-semibold text-foreground text-sm">
                {t("userSettings")}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {t("manageAccount")}
              </div>
            </div>
            <button
              className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-muted transition-colors text-left text-sm"
              onClick={() => {
                setShowAccountSettings(true);
                setShowUserMenu(false);
              }}
            >
              <Settings size={15} className="text-muted-foreground" />
              <span>{t("accountSettings")}</span>
            </button>
            <button className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-muted transition-colors text-left text-sm text-destructive">
              <LogOut size={15} />
              <span>{t("logOut")}</span>
            </button>
          </div>
        )}
        {showAccountSettings && (
          <AccountSettingsMenu
            onClose={() => setShowAccountSettings(false)}
          />
        )}
      </div>
    </header>
  );
}
