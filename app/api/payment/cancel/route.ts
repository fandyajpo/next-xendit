import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/db/client";
import { users, activityLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Downgrade the user's plan status to "free"
    db.update(users)
      .set({ plan: "free" })
      .where(eq(users.id, session.userId))
      .run();

    // Log the cancellation action
    db.insert(activityLogs)
      .values({
        userId: session.userId,
        action: "cancel",
        details: JSON.stringify({ reason: "User requested downgrade" }),
      })
      .run();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cancel plan error:", error);
    return NextResponse.json(
      { error: "Failed to cancel plan" },
      { status: 500 }
    );
  }
}
