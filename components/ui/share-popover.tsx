"use client";

import type { ChartType } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Share2, Download } from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/hooks/useTranslation";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

interface SharePopoverProps {
  entityName: string;
  dashboard?: {
    name: string;
    description: string;
    widgets: {
      title: string;
      userQuery: string;
      chartType: ChartType;
      data: any;
    }[];
  };
  widget?: {
    title: string;
    userQuery: string;
    chartType: ChartType;
    data: any;
  };
}

export function SharePopover({
  entityName,
  dashboard,
  widget,
}: SharePopoverProps) {
  const { t } = useTranslation();
  const { toast } = useToast();

  const cardStyle = `background: #fff; border: 1px solid #e5e7eb; border-radius: 0.75rem; box-shadow: 0 2px 8px 0 rgba(0,0,0,0.04); padding: 1.5rem; margin-bottom: 2rem; max-width: 600px; color: #18181b; font-family: Inter, sans-serif;`;
  const titleStyle = `font-size: 1.25rem; font-weight: 600; color: #18181b; margin-bottom: 0.5rem;`;
  const subtitleStyle = `font-size: 1rem; color: #71717a; margin-bottom: 1rem;`;
  const labelStyle = `font-size: 0.95rem; color: #71717a; margin-bottom: 0.25rem;`;
  const chartJsCdn =
    '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>';
  const chartColors = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

  interface ChartBlockData {
    values: number[];
  }

  const chartBlock = (
    id: string,
    chartType: ChartType,
    data: ChartBlockData,
  ) => {
    let chartData: { labels: string[]; values: number[] } = {
      labels: [],
      values: [],
    };

    // Placeholder labels
    if (chartType === "pie") {
      chartData.labels = ["Premium", "Standard", "Basic"];
      chartData.values = data.values;
    } else if (chartType === "bar") {
      chartData.labels = ["Q1", "Q2", "Q3", "Q4"];
      chartData.values = data.values;
    } else {
      chartData.labels = data.values.map((_, i: number) => `Month ${i + 1}`);
      chartData.values = data.values;
    }

    const backgroundColor = chartType === "pie" ? chartColors : chartColors[0];
    const borderColor = chartType === "pie" ? chartColors : chartColors[0];

    return `
      <div style="background: #f8fafc; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem;">
        <canvas id="${id}" width="500" height="260"></canvas>
      </div>
      <script>
      new Chart(document.getElementById('${id}').getContext('2d'), {
        type: '${
          chartType === "pie" ? "pie" : chartType === "bar" ? "bar" : "line"
        }',
        data: {
          labels: ${JSON.stringify(chartData.labels)},
          datasets: [{
            label: 'Value',
            data: ${JSON.stringify(chartData.values)},
            backgroundColor: ${JSON.stringify(backgroundColor)},
            borderColor: ${JSON.stringify(borderColor)},
            borderWidth: 2
          }]
        },
        options: { responsive: false, plugins: { legend: { display: ${
          chartType === "pie" ? "true" : "false"
        } } }, scales: { x: { grid: { color: '#e5e7eb' }, ticks: { color: '#71717a' } }, y: { grid: { color: '#e5e7eb' }, ticks: { color: '#71717a' } } } }
      });
      </script>
    `;
  };

  const getWidgetBody = (widgetArg?: {
    title: string;
    userQuery: string;
    chartType: ChartType;
    data: any;
  }) => {
    const w = widgetArg || widget;
    if (!w) return "";
    let html = `<style>.card{${cardStyle}} .title{${titleStyle}} .label{${labelStyle}} pre{background:#f4f4f4;padding:1em;border-radius:6px;overflow-x:auto;}</style>${chartJsCdn}`;
    html += `<div class="card">`;
    html += `<div class="title">${w.title}</div>`;
    html += chartBlock("widget_chart", w.chartType as ChartType, w.data);
    html += `</div>`;
    return html;
  };

  const getDashboardBody = () => {
    if (!dashboard) return "";
    let html = `<style>.card{${cardStyle}} .title{${titleStyle}} .subtitle{${subtitleStyle}} .label{${labelStyle}} pre{background:#f4f4f4;padding:1em;border-radius:6px;overflow-x:auto;}</style>${chartJsCdn}`;
    html += `<div class="card">`;
    html += `<div class="title">${dashboard.name}</div>`;
    html += `<div class="subtitle">${dashboard.description}</div>`;
    html += `</div>`;
    dashboard.widgets.forEach((w) => {
      html += getWidgetBody(w);
    });
    return html;
  };

  const getExportData = () => {
    const subject = `Shared ${entityName}`;
    let html = "";
    let filename = "export.pdf";
    if (widget) {
      filename = (widget.title || "widget") + ".pdf";
      html = `<!DOCTYPE html><html><head><meta charset='utf-8'><title>${
        widget.title || "Widget"
      }</title></head><body>${getWidgetBody()}</body></html>`;
    } else if (dashboard) {
      filename = (dashboard.name || "dashboard") + ".pdf";
      html = `<!DOCTYPE html><html><head><meta charset='utf-8'><title>${
        dashboard.name || "Dashboard"
      }</title></head><body>${getDashboardBody()}</body></html>`;
    }
    return { subject, html, filename };
  };

  const handleSendEmail = () => {
    const { subject, html } = getExportData();
    window.location.href = `mailto:?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(html)}`;
    toast({
      title: t("emailClientOpened"),
      description: `${t("readyToSend")} ${entityName} ${t("exportAsHtml")}.`,
    });
  };

  const handleExport = async () => {
    const { filename, html } = getExportData();
    const iframe = document.createElement("iframe");

    // Fixed width for consistent layout capture
    const captureWidth = 800;
    iframe.style.position = "fixed";
    iframe.style.top = "0";
    iframe.style.left = "0";
    iframe.style.width = `${captureWidth}px`;
    iframe.style.height = "1000px";
    iframe.style.visibility = "hidden";
    iframe.style.pointerEvents = "none";
    iframe.style.zIndex = "-9999";

    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(html);
    doc.close();

    // Wait for Chart.js and other assets to load and render
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // Adjust height to content for full capture
    const bodyHeight = doc.body.scrollHeight;
    iframe.style.height = bodyHeight + "px";

    try {
      const canvas = await html2canvas(doc.body, {
        scale: 2, // Higher resolution
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      // PDF standard A4 size in points (1 pt = 1/72 inch)
      const pdfWidth = 595.28;
      const pdfHeight = 841.89;

      // Calculate scaled dimensions to fit width
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
      });

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(
        imgData,
        "PNG",
        0,
        position,
        imgWidth,
        imgHeight,
        undefined,
        "FAST",
      );
      heightLeft -= pdfHeight;

      // Add subsequent pages if content is taller than A4
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(
          imgData,
          "PNG",
          0,
          position,
          imgWidth,
          imgHeight,
          undefined,
          "FAST",
        );
        heightLeft -= pdfHeight;
      }

      pdf.save(filename);

      toast({
        title: t("exported"),
        description: `${filename} ${t("downloaded")}.`,
      });
    } catch (error) {
      console.error("PDF export failed:", error);
      toast({
        title: t("exportFailed"),
        description: t("exportFailedMessage") || "Failed to generate PDF.",
        variant: "destructive",
      });
    } finally {
      document.body.removeChild(iframe);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Share">
          <Share2 size={16} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <div className="flex flex-col gap-2">
          <Button
            size="sm"
            className="w-full"
            variant="outline"
            onClick={handleSendEmail}
          >
            {t("shareViaEmail")}
          </Button>
          <Button
            size="sm"
            className="w-full"
            variant="outline"
            onClick={handleExport}
          >
            <Download size={16} />
            {t("export")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
