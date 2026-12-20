import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  const agents = db.prepare("SELECT * FROM agents").all();
  const requests = db.prepare("SELECT * FROM requests").all();

  return NextResponse.json({
    message: "Database initialized successfully",
    agentsCount: agents.length,
    requestsCount: requests.length,
    agents,
    requests,
  });
}