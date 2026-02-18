import { NextResponse } from "next/server";
import {
    getAllAgents,
    saveAgent,
    type StoredAgent,
} from "@/lib/agent-store";
import { scheduleAgent } from "@/lib/agent-scheduler";

export async function GET() {
    try {
        const agents = getAllAgents();
        return NextResponse.json({ agents });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const agent: StoredAgent = {
            id: body.id || Date.now(),
            name: body.name,
            description: body.description || "",
            query: body.query,
            schedule: body.schedule || "",
            scheduleType: body.scheduleType || body.scheduleConfig?.type || "interval",
            scheduleConfig: body.scheduleConfig || {},
            monitoring: body.monitoring || false,
            monitoringMetrics: body.monitoringMetrics || "",
            monitoringAnomalies: body.monitoringAnomalies || "",
            alerting: body.alerting || false,
            alertThreshold: body.alertThreshold || "",
            deliveryChannels: body.deliveryChannels || [],
            alertEmails: body.alertEmails || [],
            status: body.status || "active",
            groups: body.groups || [],
            createdAt: new Date().toISOString(),
            sources: body.sources,
        };

        saveAgent(agent);

        // Schedule if active
        if (agent.status === "active") {
            scheduleAgent(agent.id);
        }

        return NextResponse.json({ agent }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
