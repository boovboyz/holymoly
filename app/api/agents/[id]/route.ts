import { NextResponse } from "next/server";
import { getAgent, saveAgent, deleteAgent, getAgentRuns } from "@/lib/agent-store";
import { scheduleAgent, cancelAgent } from "@/lib/agent-scheduler";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { id } = await params;
        const agentId = parseInt(id, 10);
        const agent = getAgent(agentId);
        if (!agent) {
            return NextResponse.json({ error: "Agent not found" }, { status: 404 });
        }
        const runs = getAgentRuns(agentId);
        return NextResponse.json({ agent, runs });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { id } = await params;
        const agentId = parseInt(id, 10);
        const existing = getAgent(agentId);
        if (!existing) {
            return NextResponse.json({ error: "Agent not found" }, { status: 404 });
        }
        const body = await request.json();
        const updated = { ...existing, ...body, id: agentId };
        saveAgent(updated);

        // Reschedule
        if (updated.status === "active") {
            scheduleAgent(agentId);
        } else {
            cancelAgent(agentId);
        }

        return NextResponse.json({ agent: updated });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { id } = await params;
        const agentId = parseInt(id, 10);
        cancelAgent(agentId);
        const deleted = deleteAgent(agentId);
        if (!deleted) {
            return NextResponse.json({ error: "Agent not found" }, { status: 404 });
        }
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
