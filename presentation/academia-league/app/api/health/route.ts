import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "academia-league-next-demo",
    timestamp: new Date().toISOString(),
  });
}