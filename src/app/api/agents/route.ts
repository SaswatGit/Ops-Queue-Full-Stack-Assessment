
import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
    try {
        const agents = db.prepare(`
      SELECT id, name, skills, capacity
      FROM agents
      ORDER BY id ASC
    `).all() as {
            id: string;
            name: string;
            skills: string;
            capacity: number;
        }[];

        const formattedAgents = agents.map((agent) => ({
            ...agent,
            skills: JSON.parse(agent.skills),
        }));

        return NextResponse.json(formattedAgents);
    } catch (error) {
        console.error("Failed to fetch agents:", error);

        return NextResponse.json(
            { error: "Failed to fetch agents" },
            { status: 500 }
        );
    }
}
