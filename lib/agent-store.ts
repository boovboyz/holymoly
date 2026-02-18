import fs from "fs";
import path from "path";

export interface StoredAgent {
    id: number;
    name: string;
    description: string;
    query: string;
    schedule: string;
    scheduleType: "interval" | "daily" | "weekly" | "monthly";
    scheduleConfig: Record<string, any>;
    monitoring: boolean;
    monitoringMetrics: string;
    monitoringAnomalies: string;
    alerting: boolean;
    alertThreshold: string;
    deliveryChannels: string[];
    alertEmails: string[];
    status: "active" | "paused";
    groups: string[];
    createdAt: string;
    lastRun?: string;
    nextRun?: string;
    sources?: {
        dataSources: { name: string; type: string; description: string }[];
        knowledgeItems: { name: string; description: string }[];
    };
}

export interface AgentRun {
    id: string;
    agentId: number;
    startedAt: string;
    completedAt?: string;
    status: "running" | "success" | "failed";
    queryResult?: any;
    sqlResult?: any;
    error?: string;
    emailSent?: boolean;
    anomalies?: { rule: string; detail: string; severity: "warning" | "critical" }[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const AGENTS_FILE = path.join(DATA_DIR, "agents.json");
const RUNS_FILE = path.join(DATA_DIR, "agent-runs.json");

function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

function readJSON<T>(filePath: string, defaultValue: T): T {
    ensureDataDir();
    if (!fs.existsSync(filePath)) {
        return defaultValue;
    }
    try {
        const data = fs.readFileSync(filePath, "utf-8");
        return JSON.parse(data) as T;
    } catch {
        return defaultValue;
    }
}

function writeJSON<T>(filePath: string, data: T) {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// --- Agent CRUD ---

export function getAllAgents(): StoredAgent[] {
    return readJSON<StoredAgent[]>(AGENTS_FILE, []);
}

export function getAgent(id: number): StoredAgent | undefined {
    return getAllAgents().find((a) => a.id === id);
}

export function saveAgent(agent: StoredAgent): StoredAgent {
    const agents = getAllAgents();
    const existingIdx = agents.findIndex((a) => a.id === agent.id);
    if (existingIdx >= 0) {
        agents[existingIdx] = agent;
    } else {
        agents.push(agent);
    }
    writeJSON(AGENTS_FILE, agents);
    return agent;
}

export function deleteAgent(id: number): boolean {
    const agents = getAllAgents();
    const filtered = agents.filter((a) => a.id !== id);
    if (filtered.length === agents.length) return false;
    writeJSON(AGENTS_FILE, filtered);
    return true;
}

export function updateAgentLastRun(id: number, lastRun: string) {
    const agent = getAgent(id);
    if (agent) {
        agent.lastRun = lastRun;
        saveAgent(agent);
    }
}

// --- Run History ---

export function getAgentRuns(agentId: number): AgentRun[] {
    const allRuns = readJSON<AgentRun[]>(RUNS_FILE, []);
    return allRuns
        .filter((r) => r.agentId === agentId)
        .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
}

export function saveAgentRun(run: AgentRun) {
    const allRuns = readJSON<AgentRun[]>(RUNS_FILE, []);
    const existingIdx = allRuns.findIndex((r) => r.id === run.id);
    if (existingIdx >= 0) {
        allRuns[existingIdx] = run;
    } else {
        allRuns.push(run);
    }
    // Keep only last 50 runs per agent
    const agentRuns = allRuns.filter((r) => r.agentId === run.agentId);
    if (agentRuns.length > 50) {
        const oldIds = agentRuns
            .sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime())
            .slice(0, agentRuns.length - 50)
            .map((r) => r.id);
        const trimmed = allRuns.filter((r) => !oldIds.includes(r.id));
        writeJSON(RUNS_FILE, trimmed);
    } else {
        writeJSON(RUNS_FILE, allRuns);
    }
}
