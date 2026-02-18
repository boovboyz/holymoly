import React from "react";

interface SourceTileProps {
  title: string;
  icon?: React.ReactNode;
}

export function SourceTile({ title, icon }: SourceTileProps) {
  return (
    <div className="flex flex-row items-center justify-center gap-1 px-1 rounded-md border border-border bg-muted/40 min-w-[120px] max-w-xs">
      {icon && <span className="text-xs">{icon}</span>}
      <p className="text-xs text-foreground text-center break-words leading-snug">
        {title}
      </p>
    </div>
  );
}
