import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { users, activityLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const callbackToken = request.headers.get("x-callback-token");
    const webhookToken = process.env.XENDIT_WEBHOOK_TOKEN;

    if (!webhookToken || callbackToken !== webhookToken) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid callback token" },
        { status: 401 }
      );
    }

    const payload = await request.json();
    const { status, external_id, id: invoiceId, payment_method } = payload;

    if (status === "PAID" && external_id && typeof external_id === "string") {
      // Parse userId out of external_id pattern e.g. "upgrade-{userId}-{timestamp}"
      const parts = external_id.split("-");
      if (parts[0] === "upgrade" && parts[1]) {
        const userId = parseInt(parts[1], 10);
        if (!isNaN(userId)) {
          // Update user's plan to pro in SQLite
          db.update(users)
            .set({ plan: "pro" })
            .where(eq(users.id, userId))
            .run();

          // Log the upgrade action
          db.insert(activityLogs)
            .values({
              userId,
              action: "upgrade",
              details: JSON.stringify({ invoiceId, paymentMethod: payment_method || "unknown" }),
            })
            .run();

          console.log(`Successfully upgraded user ID ${userId} to pro`);
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
