import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const user = db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .get();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requirePro() {
  const user = await requireAuth();
  if (user.plan !== "pro") {
    redirect("/dashboard");
  }
  return user;
}
