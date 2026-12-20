import { NextResponse } from "next/server";
import { runAssignment } from "@/lib/assignment";
import db from "@/lib/db";

export async function POST() {
  try {
    const result = runAssignment(db);

    return NextResponse.json({
      message: "Assignment completed successfully",
      assignedCount: result.assignedCount,
      unassignedIds: result.unassignedIds,
    });
  } catch (error) {
    console.error("Assignment failed:", error);

    return NextResponse.json(
      { error: "Failed to run assignment" },
      { status: 500 }
    );
  }
}