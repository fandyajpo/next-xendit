import Link from "next/link";
import { getSession } from "@/lib/session";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { PlanBadge } from "./plan-badge";
import { Button } from "./ui/button";

export async function Navbar() {
  const session = await getSession();
  let dbUser = null;

  if (session) {
    dbUser = db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .get();
  }

  return (
    <nav className="flex h-14 items-center justify-between border-b px-6 bg-card">
      <Link href="/" className="font-bold text-lg hover:opacity-80">
        Next Xendit
      </Link>
      <div className="flex items-center gap-4">
        {dbUser ? (
          <>
            <span className="text-sm text-muted-foreground">{dbUser.email}</span>
            <PlanBadge plan={dbUser.plan} />
            {dbUser.plan === "pro" && (
              <Link href="/dashboard/pro" className="text-sm font-medium hover:underline">
                Pro Feature
              </Link>
            )}
            <form action="/api/auth/logout" method="POST">
              <Button type="submit" variant="ghost" size="sm">
                Log out
              </Button>
            </form>
          </>
        ) : (
          <Link href="/login">
            <Button size="sm">Sign In</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}
