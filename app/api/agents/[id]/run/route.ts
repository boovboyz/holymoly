import { NextResponse } from "next/server";
import { executeAgent } from "@/lib/agent-scheduler";

export async function POST(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { id } = await params;
        const agentId = parseInt(id, 10);
        const run = await executeAgent(agentId);
        return NextResponse.json({ run });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
