"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface DatabricksColumn {
  name: string;
  type_name: string;
  type_text: string;
  position: number;
}

interface PlotlyChartProps {
  data: {
    manifest: {
      schema: {
        columns: DatabricksColumn[];
      };
    };
    result: {
      data_array: any[][];
      row_count: number;
    };
  };
}

type DetectedChartType = "bar" | "line" | "pie" | "grouped_bar" | "table";

function isNumericType(typeName: string): boolean {
  const numericTypes = [
    "INT",
    "BIGINT",
    "SMALLINT",
    "TINYINT",
    "FLOAT",
    "DOUBLE",
    "DECIMAL",
    "LONG",
    "SHORT",
    "BYTE",
    "NUMBER",
  ];
  return numericTypes.some((t) => typeName.toUpperCase().includes(t));
}

function isDateType(typeName: string): boolean {
  const dateTypes = ["DATE", "TIMESTAMP", "DATETIME"];
  return dateTypes.some((t) => typeName.toUpperCase().includes(t));
}

function detectChartType(columns: DatabricksColumn[], rowCount: number): DetectedChartType {
  const numericCols = columns.filter((c) => isNumericType(c.type_name));
  const categoricalCols = columns.filter(
    (c) => !isNumericType(c.type_name) && !isDateType(c.type_name),
  );
  const dateCols = columns.filter((c) => isDateType(c.type_name));

  // Date + numeric → line chart
  if (dateCols.length >= 1 && numericCols.length >= 1) {
    return "line";
  }

  // 1 categorical + 1 numeric with few categories → pie
  if (categoricalCols.length === 1 && numericCols.length === 1 && rowCount <= 10) {
    return "pie";
  }

  // 1 categorical + multiple numeric → grouped bar
  if (categoricalCols.length >= 1 && numericCols.length > 1) {
    return "grouped_bar";
  }

  // 1 categorical + 1 numeric → bar
  if (categoricalCols.length >= 1 && numericCols.length === 1) {
    return "bar";
  }

  // Fallback
  if (numericCols.length >= 1) {
    return "bar";
  }

  return "table";
}

const CHART_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#f59e0b", // amber
  "#10b981", // emerald
  "#3b82f6", // blue
  "#ef4444", // red
  "#14b8a6", // teal
  "#f97316", // orange
  "#84cc16", // lime
];

const DARK_LAYOUT: Partial<Plotly.Layout> = {
  paper_bgcolor: "transparent",
  plot_bgcolor: "transparent",
  font: {
    color: "#a1a1aa",
    family: "Inter, system-ui, sans-serif",
    size: 12,
  },
  margin: { t: 40, r: 20, b: 50, l: 60 },
  xaxis: {
    gridcolor: "rgba(255,255,255,0.06)",
    zerolinecolor: "rgba(255,255,255,0.1)",
    tickfont: { color: "#a1a1aa" },
  },
  yaxis: {
    gridcolor: "rgba(255,255,255,0.06)",
    zerolinecolor: "rgba(255,255,255,0.1)",
    tickfont: { color: "#a1a1aa" },
  },
  legend: {
    font: { color: "#d4d4d8" },
    bgcolor: "transparent",
  },
  hoverlabel: {
    bgcolor: "#27272a",
    bordercolor: "#3f3f46",
    font: { color: "#fafafa", size: 13 },
  },
  autosize: true,
};

const PLOT_CONFIG: Partial<Plotly.Config> = {
  displaylogo: false,
  responsive: true,
  modeBarButtonsToRemove: ["lasso2d", "select2d"],
  toImageButtonOptions: {
    format: "png",
    scale: 2,
  },
};

export function PlotlyChart({ data }: PlotlyChartProps) {
  const { columns, rows, chartType, plotData, layout } = useMemo(() => {
    const cols = data.manifest.schema.columns;
    const rows = data.result.data_array;
    const rowCount = data.result.row_count || rows.length;
    const type = detectChartType(cols, rowCount);

    const numericCols = cols.filter((c) => isNumericType(c.type_name));
    const categoricalCols = cols.filter(
      (c) => !isNumericType(c.type_name) && !isDateType(c.type_name),
    );
    const dateCols = cols.filter((c) => isDateType(c.type_name));

    let traces: Plotly.Data[] = [];
    let chartLayout: Partial<Plotly.Layout> = { ...DARK_LAYOUT };

    if (type === "table") {
      return { columns: cols, rows, chartType: type, plotData: [], layout: chartLayout };
    }

    // Determine the label column (x-axis)
    const labelCol = dateCols[0] || categoricalCols[0];
    const labelIdx = labelCol ? cols.indexOf(labelCol) : 0;
    const labels = rows.map((row) => row[labelIdx]);

    if (type === "pie") {
      const valueCol = numericCols[0];
      const valueIdx = cols.indexOf(valueCol);
      const values = rows.map((row) => parseFloat(row[valueIdx]) || 0);

      traces = [
        {
          type: "pie",
          labels,
          values,
          marker: {
            colors: CHART_COLORS.slice(0, labels.length),
          },
          textinfo: "label+percent",
          textfont: { color: "#fafafa", size: 11 },
          hoverinfo: "label+value+percent",
          hole: 0.35,
        },
      ];
      chartLayout = {
        ...chartLayout,
        showlegend: true,
        legend: {
          ...chartLayout.legend,
          orientation: "h" as const,
          y: -0.15,
        },
      };
    } else if (type === "line") {
      numericCols.forEach((col, i) => {
        const colIdx = cols.indexOf(col);
        traces.push({
          type: "scatter",
          mode: "lines+markers",
          name: col.name,
          x: labels,
          y: rows.map((row) => parseFloat(row[colIdx]) || 0),
          line: { color: CHART_COLORS[i % CHART_COLORS.length], width: 2.5 },
          marker: { size: 5, color: CHART_COLORS[i % CHART_COLORS.length] },
        });
      });
      chartLayout = {
        ...chartLayout,
        xaxis: {
          ...chartLayout.xaxis,
          title: { text: labelCol?.name || "", font: { color: "#a1a1aa" } },
        },
        yaxis: {
          ...chartLayout.yaxis,
          title: {
            text: numericCols.length === 1 ? numericCols[0].name : "",
            font: { color: "#a1a1aa" },
          },
        },
      };
    } else if (type === "grouped_bar") {
      numericCols.forEach((col, i) => {
        const colIdx = cols.indexOf(col);
        traces.push({
          type: "bar",
          name: col.name,
          x: labels,
          y: rows.map((row) => parseFloat(row[colIdx]) || 0),
          marker: {
            color: CHART_COLORS[i % CHART_COLORS.length],
            line: { width: 0 },
          },
        });
      });
      chartLayout = {
        ...chartLayout,
        barmode: "group",
        xaxis: {
          ...chartLayout.xaxis,
          title: { text: labelCol?.name || "", font: { color: "#a1a1aa" } },
        },
      };
    } else {
      // bar
      const valueCol = numericCols[0];
      const valueIdx = cols.indexOf(valueCol);
      traces = [
        {
          type: "bar",
          x: labels,
          y: rows.map((row) => parseFloat(row[valueIdx]) || 0),
          marker: {
            color: CHART_COLORS.slice(0, labels.length),
            line: { width: 0 },
          },
          hovertemplate: `%{x}<br>${valueCol.name}: %{y:,.2f}<extra></extra>`,
        },
      ];
      chartLayout = {
        ...chartLayout,
        xaxis: {
          ...chartLayout.xaxis,
          title: { text: labelCol?.name || "", font: { color: "#a1a1aa" } },
        },
        yaxis: {
          ...chartLayout.yaxis,
          title: { text: valueCol?.name || "", font: { color: "#a1a1aa" } },
        },
      };
    }

    return { columns: cols, rows, chartType: type, plotData: traces, layout: chartLayout };
  }, [data]);

  if (chartType === "table") {
    return null; // Fall back to SqlResultTable
  }

  return (
    <div className="mt-4 mb-2 rounded-lg border border-border overflow-hidden bg-card/50">
      <Plot
        data={plotData}
        layout={{
          ...layout,
          height: 380,
        }}
        config={PLOT_CONFIG}
        style={{ width: "100%", height: "380px" }}
        useResizeHandler
      />
    </div>
  );
}
