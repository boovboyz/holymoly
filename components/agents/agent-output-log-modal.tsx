import type { AgentOutputLog } from "@/lib/types";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { AgentOutputLogManager } from "@/lib/output-log";

interface AgentOutputLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  agentId: number;
  agentName?: string;
}

export function AgentOutputLogModal({
  isOpen,
  onClose,
  agentId,
  agentName,
}: AgentOutputLogModalProps) {
  const logs: AgentOutputLog[] = AgentOutputLogManager.getLogsForAgent(agentId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl w-full max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Output Log {agentName ? `— ${agentName}` : ""}
          </DialogTitle>
          <DialogClose asChild>
            <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </DialogClose>
        </DialogHeader>
        <div className="space-y-4">
          {logs.length === 0 ? (
            <div className="text-muted-foreground text-sm">
              No output logs for this agent.
            </div>
          ) : (
            <div className="border rounded bg-muted/50 divide-y divide-border">
              {logs
                .slice()
                .reverse()
                .map((log) => (
                  <div key={log.id} className="p-3 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {log.type.toUpperCase()}
                      </span>
                      <span>to</span>
                      <span className="text-foreground">
                        {Array.isArray(log.to) ? log.to.join(", ") : log.to}
                      </span>
                      <span className="ml-auto">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    {log.subject && (
                      <div className="text-xs text-foreground font-medium">
                        Subject: {log.subject}
                      </div>
                    )}
                    <div className="text-sm text-foreground whitespace-pre-line">
                      {log.content}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
