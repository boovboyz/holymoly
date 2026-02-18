import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587", 10);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER;

export function isEmailConfigured(): boolean {
    return !!(SMTP_HOST && SMTP_USER && SMTP_PASS);
}

function createTransport() {
    if (!isEmailConfigured()) {
        throw new Error(
            "SMTP not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS env vars."
        );
    }
    return nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function buildDataTable(
    columns: string[],
    rows: any[][],
    maxRows: number = 20
): string {
    if (!columns.length || !rows.length) return "";

    const displayRows = rows.slice(0, maxRows);
    const truncated = rows.length > maxRows;

    const headerCells = columns
        .map(
            (col) =>
                `<th style="padding: 8px 12px; text-align: left; border-bottom: 2px solid #6366f1; color: #a0a0b0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">${escapeHtml(col)}</th>`
        )
        .join("");

    const bodyRows = displayRows
        .map((row, rowIdx) => {
            const cells = row
                .map(
                    (cell) =>
                        `<td style="padding: 8px 12px; border-bottom: 1px solid #2a2a3e; color: #e0e0e0; font-size: 13px;">${escapeHtml(String(cell ?? ""))}</td>`
                )
                .join("");
            const bgColor = rowIdx % 2 === 0 ? "#1a1a2e" : "#16162a";
            return `<tr style="background: ${bgColor};">${cells}</tr>`;
        })
        .join("");

    return `
    <table style="width: 100%; border-collapse: collapse; border-radius: 8px; overflow: hidden; margin: 16px 0;">
      <thead><tr style="background: #0d0d1a;">${headerCells}</tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
    ${truncated ? `<p style="color: #666; font-size: 12px; font-style: italic;">Showing ${maxRows} of ${rows.length} rows</p>` : ""}
  `;
}

function buildAnomalySection(anomalies: AnomalyAlert[]): string {
    if (!anomalies.length) return "";

    const alertRows = anomalies
        .map((a) => {
            const color = a.severity === "critical" ? "#ef4444" : "#f59e0b";
            const icon = a.severity === "critical" ? "🔴" : "⚠️";
            return `
      <div style="display: flex; align-items: flex-start; gap: 10px; padding: 12px; margin-bottom: 8px; background: ${a.severity === "critical" ? "#ef44441a" : "#f59e0b1a"}; border: 1px solid ${color}33; border-radius: 8px;">
        <span style="font-size: 16px; flex-shrink: 0;">${icon}</span>
        <div>
          <p style="margin: 0; color: ${color}; font-weight: 600; font-size: 13px;">${escapeHtml(a.rule)}</p>
          <p style="margin: 4px 0 0 0; color: #a0a0b0; font-size: 12px;">${escapeHtml(a.detail)}</p>
        </div>
      </div>`;
        })
        .join("");

    return `
    <div style="margin: 20px 0;">
      <h3 style="color: #ef4444; font-size: 14px; margin: 0 0 12px 0; display: flex; align-items: center; gap: 6px;">
        🚨 Anomaly Alerts (${anomalies.length})
      </h3>
      ${alertRows}
    </div>
  `;
}

export interface AnomalyAlert {
    rule: string;
    detail: string;
    severity: "warning" | "critical";
}

export interface AgentEmailData {
    agentName: string;
    query: string;
    sqlQuery?: string;
    resultSummary: string;
    rowCount: number;
    columns?: string[];
    rows?: any[][];
    anomalies?: AnomalyAlert[];
    schedule?: string;
    executedAt: string;
}

export async function sendAgentResultEmail(
    to: string[],
    data: AgentEmailData
) {
    if (!isEmailConfigured()) {
        console.log(
            `[Email] SMTP not configured, skipping email to: ${to.join(", ")}`
        );
        return false;
    }

    const transporter = createTransport();
    const hasAnomalies = data.anomalies && data.anomalies.length > 0;
    const criticalCount =
        data.anomalies?.filter((a) => a.severity === "critical").length || 0;

    const statusBadge = hasAnomalies
        ? `<span style="display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; background: ${criticalCount > 0 ? "#ef44442a" : "#f59e0b2a"}; color: ${criticalCount > 0 ? "#ef4444" : "#f59e0b"}; margin-left: 12px;">${data.anomalies!.length} Alert${data.anomalies!.length > 1 ? "s" : ""}</span>`
        : `<span style="display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; background: #10b9812a; color: #10b981; margin-left: 12px;">✓ Healthy</span>`;

    const dataTable = buildDataTable(data.columns || [], data.rows || []);

    const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"></head>
  <body style="margin: 0; padding: 0; background: #0f0f1a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
    <div style="max-width: 700px; margin: 0 auto; padding: 20px;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7); padding: 28px 24px; border-radius: 16px 16px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 700;">
          ⚡ ${escapeHtml(data.agentName)}
          ${statusBadge}
        </h1>
        <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0 0; font-size: 13px;">
          Executed ${data.executedAt} ${data.schedule ? ` · Schedule: ${escapeHtml(data.schedule)}` : ""}
        </p>
      </div>

      <!-- Body -->
      <div style="background: #1a1a2e; padding: 24px; border-radius: 0 0 16px 16px; border: 1px solid #2a2a3e; border-top: none;">
        
        ${hasAnomalies ? buildAnomalySection(data.anomalies!) : ""}

        <!-- Summary -->
        <div style="margin-bottom: 20px;">
          <h3 style="color: #a0a0b0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px 0;">Summary</h3>
          <p style="color: #e0e0e0; margin: 0; font-size: 14px; line-height: 1.6;">${escapeHtml(data.resultSummary)}</p>
        </div>

        <!-- Query -->
        <div style="margin-bottom: 20px;">
          <h3 style="color: #a0a0b0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px 0;">Natural Language Query</h3>
          <div style="background: #0d0d1a; border: 1px solid #2a2a3e; border-radius: 8px; padding: 12px;">
            <p style="color: #c4b5fd; margin: 0; font-size: 13px; font-style: italic;">"${escapeHtml(data.query)}"</p>
          </div>
        </div>

        ${data.sqlQuery
            ? `
        <!-- SQL -->
        <div style="margin-bottom: 20px;">
          <h3 style="color: #a0a0b0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px 0;">Generated SQL</h3>
          <div style="background: #0d0d1a; border: 1px solid #2a2a3e; border-radius: 8px; padding: 12px; overflow-x: auto;">
            <code style="color: #8b5cf6; font-size: 12px; white-space: pre-wrap; word-break: break-all;">${escapeHtml(data.sqlQuery)}</code>
          </div>
        </div>
        `
            : ""
        }

        <!-- Results -->
        <div style="margin-bottom: 20px;">
          <h3 style="color: #a0a0b0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px 0;">
            Results · <span style="color: #e0e0e0; font-size: 13px; text-transform: none; letter-spacing: normal;">${data.rowCount} row${data.rowCount !== 1 ? "s" : ""}</span>
          </h3>
          ${dataTable || '<p style="color: #666; font-size: 13px;">No data returned</p>'}
        </div>

        <!-- Footer -->
        <div style="border-top: 1px solid #2a2a3e; padding-top: 16px; margin-top: 24px;">
          <p style="color: #4a4a5e; font-size: 11px; margin: 0; text-align: center;">
            Sent by <strong style="color: #6366f1;">Ryze AI/BI Platform</strong> · Automated Agent Report
          </p>
        </div>
      </div>
    </div>
  </body>
  </html>`;

    const subjectPrefix = hasAnomalies
        ? criticalCount > 0
            ? "🔴 CRITICAL"
            : "⚠️ Alert"
        : "✅";

    try {
        await transporter.sendMail({
            from: SMTP_FROM,
            to: to.join(", "),
            subject: `${subjectPrefix} [Ryze] Agent: ${data.agentName} — ${data.rowCount} rows`,
            html,
        });
        console.log(`[Email] Sent to: ${to.join(", ")}`);
        return true;
    } catch (error) {
        console.error(`[Email] Failed to send:`, error);
        return false;
    }
}
