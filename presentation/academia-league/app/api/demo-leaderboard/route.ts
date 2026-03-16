import { NextResponse } from "next/server";

const sampleLeaderboard = [
  { rank: 1, teamName: "Curve Crushers", points: 248 },
  { rank: 2, teamName: "GPA Gliders", points: 233 },
  { rank: 3, teamName: "Quiz Wizards", points: 226 },
];

export function GET() {
  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    leaderboard: sampleLeaderboard,
  });
}