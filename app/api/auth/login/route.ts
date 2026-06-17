import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { setSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find or create user
    let user = db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .get();

    if (!user) {
      user = db
        .insert(users)
        .values({ email: normalizedEmail })
        .returning()
        .get();
    }

    // Set session cookie
    await setSession({ userId: user.id, email: user.email });

    return NextResponse.json({ user: { id: user.id, email: user.email, plan: user.plan } });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
