import { NextResponse } from "next/server";
import { db, getDemoUserId, initDb } from "@/lib/db";

export async function GET() {
  try {
    initDb();
    const database = db();
    const userId = getDemoUserId();

    const matches = database
      .prepare(
        `
        SELECT p.id, p.name, p.age, p.bio, p.city, p.interests, p.photo, m.created_at as matched_at
        FROM matches m
        JOIN profiles p ON p.id = m.profile_id
        WHERE m.user_id = ?
        ORDER BY m.created_at DESC
      `
      )
      .all(userId) as Array<{
        id: number;
        name: string;
        age: number;
        bio: string;
        city: string;
        interests: string;
        photo: string;
        matched_at: string;
      }>;

    const result = matches.map((m) => ({
      id: m.id,
      name: m.name,
      age: m.age,
      bio: m.bio,
      city: m.city,
      interests: JSON.parse(m.interests),
      photo: m.photo,
      matchedAt: m.matched_at,
    }));

    return NextResponse.json({ success: true, matches: result });
  } catch (err) {
    console.error("GET /matches error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
