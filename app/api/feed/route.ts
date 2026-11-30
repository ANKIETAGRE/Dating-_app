import { NextResponse } from "next/server";
import { db, getDemoUserId, initDb } from "@/lib/db";

export async function GET() {
  try {
    initDb();
    const database = db();
    const userId = getDemoUserId();

    // Get IDs the user has already swiped on
    const swipedRows = database
      .prepare("SELECT profile_id FROM swipes WHERE user_id = ?")
      .all(userId) as { profile_id: number }[];
    const swipedIds = new Set(swipedRows.map((r) => r.profile_id));

    // Fetch all profiles not yet swiped on
    const profiles = database
      .prepare(
        "SELECT * FROM profiles WHERE id NOT IN (SELECT profile_id FROM swipes WHERE user_id = ?)"
      )
      .all(userId) as Array<{
        id: number;
        name: string;
        age: number;
        bio: string;
        city: string;
        interests: string;
        photo: string;
      }>;

    const feed = profiles.map((p) => ({
      id: p.id,
      name: p.name,
      age: p.age,
      bio: p.bio,
      city: p.city,
      interests: JSON.parse(p.interests),
      photo: p.photo,
    }));

    // NOTE: We intentionally do NOT include any incoming-like / likedMe data.
    // The client must never know who liked the demo user before a mutual match.
    return NextResponse.json({ success: true, profiles: feed });
  } catch (err) {
    console.error("GET /feed error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
