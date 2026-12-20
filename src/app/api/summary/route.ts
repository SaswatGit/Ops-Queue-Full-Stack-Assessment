import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const totalRequests = db.prepare(`
      SELECT COUNT(*) as count FROM requests
    `).get() as { count: number };

    const assignedRequests = db.prepare(`
      SELECT COUNT(*) as count
      FROM requests
      WHERE assignedAgentId IS NOT NULL
    `).get() as { count: number };

    const unassignedRequests = db.prepare(`
      SELECT COUNT(*) as count
      FROM requests
      WHERE assignedAgentId IS NULL
    `).get() as { count: number };

    const agents = db.prepare(`
      SELECT
        a.id,
        a.name,
        a.capacity,
        COALESCE(SUM(r.effortPoints), 0) as usedCapacity
      FROM agents a
      LEFT JOIN requests r ON r.assignedAgentId = a.id
      GROUP BY a.id
      ORDER BY a.id ASC
    `).all() as {
      id: string;
      name: string;
      capacity: number;
      usedCapacity: number;
    }[];

    const unassignedList = db.prepare(`
      SELECT
        id,
        title,
        priority,
        skill,
        effortPoints,
        unassignedReason
      FROM requests
      WHERE assignedAgentId IS NULL
      ORDER BY priority ASC, createdAt ASC, id ASC
    `).all();

    return NextResponse.json({
      totalRequests: totalRequests.count,
      assignedRequests: assignedRequests.count,
      unassignedRequests: unassignedRequests.count,

      agents: agents.map((agent) => ({
        ...agent,
        remainingCapacity: agent.capacity - agent.usedCapacity,
      })),

      unassignedList,
    });
  } catch (error) {
    console.error("Failed to fetch summary:", error);

    return NextResponse.json(
      { error: "Failed to fetch summary" },
      { status: 500 }
    );
  }
}