import cron, { type ScheduledTask } from "node-cron";
import {
    getAllAgents,
    getAgent,
    updateAgentLastRun,
    saveAgentRun,
    type StoredAgent,
    type AgentRun,
} from "./agent-store";
import { callQueryAPI, executeSQL } from "./databricks";
import {
    sendAgentResultEmail,
    isEmailConfigured,
    type AnomalyAlert,
    type AgentEmailData,
} from "./email";

// Track active cron jobs by agent ID
const activeJobs = new Map<number, ScheduledTask>();

/**
 * Convert agent schedule config to a cron expression
 */
function scheduleConfigToCron(agent: StoredAgent): string | null {
    const config = agent.scheduleConfig;
    if (!config) return null;

    switch (config.type) {
        case "interval": {
            const value = parseInt(config.intervalValue || "6", 10);
            if (config.intervalUnit === "minutes") {
                return `*/${value} * * * *`;
            }
            return `0 */${value} * * *`;
        }
        case "daily": {
            const times = config.dailyTimes || ["09:00"];
            const [h, m] = times[0].split(":");
            return `${parseInt(m)} ${parseInt(h)} * * *`;
        }
        case "weekly": {
            const days = config.weeklyDays || ["monday"];
            const dayMap: Record<string, number> = {
                sunday: 0,
                monday: 1,
                tuesday: 2,
                wednesday: 3,
                thursday: 4,
                friday: 5,
                saturday: 6,
            };
            const dayNums = days.map((d: string) => dayMap[d] ?? 1).join(",");
            const [h, m] = (config.weeklyTime || "09:00").split(":");
            return `${parseInt(m)} ${parseInt(h)} * * ${dayNums}`;
        }
        case "monthly": {
            const [h, m] = (config.monthlyTime || "09:00").split(":");
            if (config.monthlyType === "date") {
                return `${parseInt(m)} ${parseInt(h)} ${config.monthlyDate || 1} * *`;
            }
            return `${parseInt(m)} ${parseInt(h)} 1-7 * *`;
        }
        default:
            return null;
    }
}

/**
 * Parse anomaly rules from the stored string format and check them against data
 */
function checkAnomalies(
    agent: StoredAgent,
    rows: any[][],
    columns: string[]
): AnomalyAlert[] {
    const alerts: AnomalyAlert[] = [];
    const anomalyStr = agent.monitoringAnomalies;
    if (!anomalyStr || !agent.monitoring) return alerts;

    const rowCount = rows.length;

    // Parse rules from the stored string: "metric condition threshold [severity]; ..."
    const ruleStrings = anomalyStr.split(";").map((s) => s.trim());

    for (const ruleStr of ruleStrings) {
        if (!ruleStr) continue;

        const severityMatch = ruleStr.match(/\[(warning|critical)\]/i);
        const severity: "warning" | "critical" =
            (severityMatch?.[1]?.toLowerCase() as "warning" | "critical") ||
            "warning";
        const cleanRule = ruleStr.replace(/\[(warning|critical)\]/i, "").trim();

        // Check for zero results
        if (cleanRule.toLowerCase().includes("equals zero")) {
            if (rowCount === 0) {
                alerts.push({
                    rule: cleanRule,
                    detail: `Query returned 0 rows`,
                    severity,
                });
            }
            continue;
        }

        // Check for exceeds threshold
        const exceedsMatch = cleanRule.match(/exceeds\s+([\d.]+)/i);
        if (exceedsMatch) {
            const threshold = parseFloat(exceedsMatch[1]);
            // Check first numeric column's values
            for (let colIdx = 0; colIdx < columns.length; colIdx++) {
                const numVals = rows
                    .map((r) => parseFloat(r[colIdx]))
                    .filter((v) => !isNaN(v));
                const maxVal = numVals.length > 0 ? Math.max(...numVals) : 0;
                if (maxVal > threshold) {
                    alerts.push({
                        rule: cleanRule,
                        detail: `Column "${columns[colIdx]}" has max value ${maxVal.toLocaleString()} (threshold: ${threshold.toLocaleString()})`,
                        severity,
                    });
                    break;
                }
            }
            continue;
        }

        // Check for drops below threshold
        const dropsMatch = cleanRule.match(/drops below\s+([\d.]+)/i);
        if (dropsMatch) {
            const threshold = parseFloat(dropsMatch[1]);
            for (let colIdx = 0; colIdx < columns.length; colIdx++) {
                const numVals = rows
                    .map((r) => parseFloat(r[colIdx]))
                    .filter((v) => !isNaN(v));
                const minVal =
                    numVals.length > 0 ? Math.min(...numVals) : Infinity;
                if (minVal < threshold && numVals.length > 0) {
                    alerts.push({
                        rule: cleanRule,
                        detail: `Column "${columns[colIdx]}" has min value ${minVal.toLocaleString()} (threshold: ${threshold.toLocaleString()})`,
                        severity,
                    });
                    break;
                }
            }
            continue;
        }

        // Check for percentage change
        const changeMatch = cleanRule.match(
            /changes by more than\s+(-?[\d.]+)%/i
        );
        if (changeMatch) {
            const pctThreshold = Math.abs(parseFloat(changeMatch[1]));
            // Compare first and last row of first numeric column
            for (let colIdx = 0; colIdx < columns.length; colIdx++) {
                const numVals = rows
                    .map((r) => parseFloat(r[colIdx]))
                    .filter((v) => !isNaN(v));
                if (numVals.length >= 2) {
                    const first = numVals[0];
                    const last = numVals[numVals.length - 1];
                    if (first !== 0) {
                        const pctChange = ((last - first) / Math.abs(first)) * 100;
                        if (Math.abs(pctChange) > pctThreshold) {
                            alerts.push({
                                rule: cleanRule,
                                detail: `Column "${columns[colIdx]}" changed by ${pctChange.toFixed(1)}% (first: ${first.toLocaleString()}, last: ${last.toLocaleString()})`,
                                severity,
                            });
                            break;
                        }
                    }
                }
            }
        }
    }

    return alerts;
}

/**
 * Execute an agent: run the query against Databricks and optionally send email
 */
export async function executeAgent(agentId: number): Promise<AgentRun> {
    const agent = getAgent(agentId);
    if (!agent) {
        throw new Error(`Agent ${agentId} not found`);
    }

    const run: AgentRun = {
        id: `run-${Date.now()}-${agentId}`,
        agentId,
        startedAt: new Date().toISOString(),
        status: "running",
    };
    saveAgentRun(run);

    try {
        // Step 1: Call Databricks Genie API
        console.log(`[Agent ${agent.name}] Executing query: "${agent.query}"`);
        const queryResult = await callQueryAPI(agent.query);
        run.queryResult = {
            content: queryResult.content,
            query: queryResult.query,
        };

        // Step 2: Execute SQL if a query was generated
        if (queryResult.query) {
            console.log(`[Agent ${agent.name}] Executing SQL...`);
            const sqlResult = await executeSQL(queryResult.query);
            const columns: string[] =
                sqlResult?.manifest?.schema?.columns?.map((c: any) => c.name) || [];
            const rows: any[][] = sqlResult?.result?.data_array || [];
            const rowCount = rows.length;

            run.sqlResult = {
                rowCount,
                columns,
            };

            // Step 3: Run anomaly detection
            const anomalies = checkAnomalies(agent, rows, columns);
            if (anomalies.length > 0) {
                run.anomalies = anomalies;
                console.log(
                    `[Agent ${agent.name}] ⚠ ${anomalies.length} anomaly alert(s) detected`
                );
            }

            // Step 4: Send email if configured
            const recipients =
                agent.alertEmails?.filter((e) => e.trim()) || [];
            if (recipients.length > 0) {
                const emailData: AgentEmailData = {
                    agentName: agent.name,
                    query: agent.query,
                    sqlQuery: queryResult.query,
                    resultSummary:
                        queryResult.content || `Query returned ${rowCount} rows.`,
                    rowCount,
                    columns,
                    rows,
                    anomalies,
                    schedule: agent.schedule,
                    executedAt: new Date().toLocaleString(),
                };

                const emailSent = await sendAgentResultEmail(
                    recipients,
                    emailData
                );
                run.emailSent = emailSent;
            }
        }

        run.status = "success";
        run.completedAt = new Date().toISOString();
        updateAgentLastRun(agentId, run.completedAt);
        console.log(
            `[Agent ${agent.name}] Execution completed successfully.`
        );
    } catch (error: any) {
        run.status = "failed";
        run.error = error.message || String(error);
        run.completedAt = new Date().toISOString();
        console.error(`[Agent ${agent.name}] Execution failed:`, error);
    }

    saveAgentRun(run);
    return run;
}

/**
 * Schedule an agent to run on its configured schedule
 */
export function scheduleAgent(agentId: number): boolean {
    const agent = getAgent(agentId);
    if (!agent || agent.status !== "active") return false;

    cancelAgent(agentId);

    const cronExpression = scheduleConfigToCron(agent);
    if (!cronExpression || !cron.validate(cronExpression)) {
        console.warn(
            `[Scheduler] Invalid cron for agent ${agent.name}: ${cronExpression}`
        );
        return false;
    }

    console.log(
        `[Scheduler] Scheduling agent "${agent.name}" with cron: ${cronExpression}`
    );
    const task = cron.schedule(cronExpression, async () => {
        console.log(`[Scheduler] Triggering agent "${agent.name}"...`);
        try {
            await executeAgent(agentId);
        } catch (err) {
            console.error(
                `[Scheduler] Agent "${agent.name}" execution error:`,
                err
            );
        }
    });

    activeJobs.set(agentId, task);
    return true;
}

/**
 * Cancel a scheduled agent
 */
export function cancelAgent(agentId: number) {
    const existing = activeJobs.get(agentId);
    if (existing) {
        existing.stop();
        activeJobs.delete(agentId);
        console.log(`[Scheduler] Cancelled agent ${agentId}`);
    }
}

/**
 * Initialize all active agents on server start
 */
export function initializeScheduler() {
    const agents = getAllAgents();
    let count = 0;
    for (const agent of agents) {
        if (agent.status === "active") {
            if (scheduleAgent(agent.id)) {
                count++;
            }
        }
    }
    console.log(`[Scheduler] Initialized ${count} active agents.`);
}

/**
 * Get scheduler status
 */
export function getSchedulerStatus() {
    return {
        activeJobs: activeJobs.size,
        agentIds: Array.from(activeJobs.keys()),
        emailConfigured: isEmailConfigured(),
    };
}
