import { NextResponse } from "next/server";
import { db, getDemoUserId, getPreLikedIds, initDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    initDb();
    const database = db();
    const body = await req.json();
    const { profileId, action } = body;

    // Validate input
    if (typeof profileId !== "number" && typeof profileId !== "string") {
      return NextResponse.json({ success: false, error: "profileId is required" }, { status: 400 });
    }
    const pid = Number(profileId);
    if (!Number.isInteger(pid) || pid <= 0) {
      return NextResponse.json({ success: false, error: "Invalid profileId" }, { status: 400 });
    }
    if (action !== "like" && action !== "pass") {
      return NextResponse.json({ success: false, error: "action must be 'like' or 'pass'" }, { status: 400 });
    }

    const userId = getDemoUserId();

    // Check if profile exists
    const profile = database
      .prepare("SELECT id FROM profiles WHERE id = ?")
      .get(pid) as { id: number } | undefined;
    if (!profile) {
      return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 });
    }

    // Prevent repeated decisions from changing earlier swipes
    const existing = database
      .prepare("SELECT action FROM swipes WHERE user_id = ? AND profile_id = ?")
      .get(userId, pid) as { action: string } | undefined;
    if (existing) {
      // Already swiped on this profile; return current state without changing anything
      const preLiked = getPreLikedIds().includes(pid);
      return NextResponse.json({
        success: true,
        isMatch: existing.action === "like" && preLiked,
        alreadySwiped: true,
        previousAction: existing.action,
      });
    }

    const now = new Date().toISOString();

    // Record the swipe
    const insertSwipe = database.prepare(
      "INSERT INTO swipes (user_id, profile_id, action, created_at) VALUES (?, ?, ?, ?)"
    );
    insertSwipe.run(userId, pid, action, now);

    let isMatch = false;

    if (action === "like") {
      // Server-side mutual matching: check if this profile has already liked the demo user
      const preLiked = getPreLikedIds().includes(pid);

      if (preLiked) {
        // Mutual match created
        const insertMatch = database.prepare(
          "INSERT OR IGNORE INTO matches (user_id, profile_id, created_at) VALUES (?, ?, ?)"
        );
        insertMatch.run(userId, pid, now);
        isMatch = true;
      }
    }

    return NextResponse.json({ success: true, isMatch, alreadySwiped: false });
  } catch (err) {
    console.error("POST /swipe error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
