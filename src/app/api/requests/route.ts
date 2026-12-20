
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { validateRequest } from "@/lib/validation";

export async function GET() {
  try {
    const requests = db.prepare(`
      SELECT
        id,
        title,
        priority,
        skill,
        effortPoints,
        createdAt,
        assignedAgentId,
        unassignedReason
      FROM requests
      ORDER BY priority ASC, createdAt ASC, id ASC
    `).all();

    return NextResponse.json(requests);
  } catch (error) {
    console.error("Failed to fetch requests:", error);

    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}



export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const validationError = validateRequest(body);

    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }

    const { title, priority, skill, effortPoints } = body;

    // Validate title
    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 120
    ) {
      return NextResponse.json(
        { error: "Title must be between 3 and 120 characters" },
        { status: 400 }
      );
    }

    // Validate priority
    if (![1, 2, 3].includes(priority)) {
      return NextResponse.json(
        { error: "Priority must be 1, 2, or 3" },
        { status: 400 }
      );
    }

    // Validate skill
    if (!["api", "ui", "data", "security"].includes(skill)) {
      return NextResponse.json(
        { error: "Invalid skill" },
        { status: 400 }
      );
    }

    // Validate effort points
    if (
      !Number.isInteger(effortPoints) ||
      effortPoints < 1 ||
      effortPoints > 5
    ) {
      return NextResponse.json(
        { error: "Effort points must be between 1 and 5" },
        { status: 400 }
      );
    }

    const id = `R${Date.now()}`;
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO requests (
        id,
        title,
        priority,
        skill,
        effortPoints,
        createdAt
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title.trim(),
      priority,
      skill,
      effortPoints,
      createdAt
    );

    return NextResponse.json(
      {
        message: "Request created successfully",
        request: {
          id,
          title: title.trim(),
          priority,
          skill,
          effortPoints,
          createdAt,
          assignedAgentId: null,
          unassignedReason: null
        }
      },
      { status: 201 }
    );

  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    console.error("Failed to create request:", error);

    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}
