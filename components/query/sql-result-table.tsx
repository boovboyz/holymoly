"use client";

import { Download, MoreVertical, Table as TableIcon, Eye } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

interface SqlResultTableProps {
  data: {
    manifest: {
      schema: {
        columns: {
          name: string;
          type_name: string;
          type_text: string;
          position: number;
        }[];
      };
    };
    result: {
      data_array: any[][];
      row_count: number;
    };
  };
}

export function SqlResultTable({ data }: SqlResultTableProps) {
  if (!data?.manifest?.schema?.columns || !data?.result?.data_array) {
    return null;
  }

  const columns = data.manifest.schema.columns;
  const rows = data.result.data_array;
  const rowCount = data.result.row_count || rows.length;

  return (
    <div className="mt-6 border border-border rounded-lg text-foreground overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2 text-sm text-foreground/90">
          <TableIcon size={16} />
          <span>Result table ({rowCount} rows)</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="max-h-[400px] overflow-auto">
        <Table className="border-collapse">
          <TableHeader className="sticky top-0 z-10">
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="w-12 text-center text-muted-foreground font-normal border-r border-border h-10 px-0">
                {/* Row number column header */}
              </TableHead>
              {columns.map((col, idx) => (
                <TableHead
                  key={idx}
                  className="px-4 h-10 border-r border-border last:border-r-0 font-medium"
                >
                  <div className="flex items-center">
                    <span className="text-sm">{col.name}</span>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, rowIdx) => (
              <TableRow key={rowIdx} className="border-border bg-transparent ring-0">
                <TableCell className="w-12 text-center text-muted-foreground text-xs border-r border-border py-1 px-0">
                  {rowIdx + 1}
                </TableCell>
                {row.map((cell, cellIdx) => (
                  <TableCell
                    key={cellIdx}
                    className="px-4 py-1 text-sm border-r border-border last:border-r-0"
                  >
                    <span className={!isNaN(cell) ? "text-right block w-full" : ""}>
                      {cell === null ? (
                        <span className="text-muted-foreground italic">null</span>
                      ) : (
                        String(!isNaN(cell) ? cell.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : cell)
                      )}
                    </span>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
