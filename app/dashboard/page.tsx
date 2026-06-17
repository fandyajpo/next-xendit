import { requireAuth } from "@/lib/auth";
import { UpgradeButton } from "@/components/upgrade-button";
import { CancelButton } from "@/components/cancel-button";
import { Navbar } from "@/components/navbar";
import { db } from "@/db/client";
import { activityLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import Link from "next/link";

interface DashboardPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const user = await requireAuth();
  const resolvedParams = await searchParams;
  const paymentStatus = resolvedParams.payment;

  // Fetch user logs sorted by newest first
  const logs = db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, user.id))
    .orderBy(desc(activityLogs.timestamp))
    .all();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 p-6 md:p-10 max-w-4xl mx-auto w-full">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back to your workspace.
            </p>
          </div>

          {paymentStatus === "success" && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4 text-emerald-500 text-sm">
              Thank you! Your payment was successful. It may take a minute for the webhook to update your status. Refresh the page to check.
            </div>
          )}

          {paymentStatus === "failed" && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4 text-destructive text-sm">
              Payment was cancelled or failed. Please try again.
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>Your profile details and subscription plan</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Email</div>
                  <div className="text-base font-semibold">{user.email}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Plan Level</div>
                  <div className="text-base font-semibold uppercase">{user.plan}</div>
                </div>
              </CardContent>
            </Card>

            {user.plan === "free" ? (
              <Card className="border-primary/50 shadow-md">
                <CardHeader>
                  <CardTitle>Upgrade to Pro</CardTitle>
                  <CardDescription>
                    Unlock all premium resources and developer features.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <ul className="list-disc pl-4 text-sm text-muted-foreground flex flex-col gap-1.5">
                    <li>Access to /dashboard/pro restricted route</li>
                    <li>Exclusive premium content and blueprints</li>
                    <li>Priority developer support</li>
                  </ul>
                  <UpgradeButton />
                </CardContent>
              </Card>
            ) : (
              <Card className="border-emerald-500/50 shadow-md">
                <CardHeader>
                  <CardTitle className="text-emerald-500">Pro Subscription Active</CardTitle>
                  <CardDescription>
                    You have unlocked all premium benefits.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    Enjoy the premium dashboard pages and additional developer features now active on your account.
                  </p>
                  <div className="flex flex-col gap-2">
                    <Link href="/dashboard/pro" className="w-full">
                      <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition cursor-pointer">
                        Enter Pro Area
                      </button>
                    </Link>
                    <CancelButton />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <Card className="w-full">
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
              <CardDescription>Records of your plan upgrade and cancellation events</CardDescription>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No subscription actions logged yet.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {logs.map((log) => {
                    const dateStr = new Date(log.timestamp).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    });
                    
                    let meta = null;
                    if (log.details) {
                      try {
                        meta = JSON.parse(log.details);
                      } catch {}
                    }

                    return (
                      <div key={log.id} className="flex flex-col sm:flex-row justify-between border-b pb-3 last:border-0 last:pb-0 gap-1">
                        <div>
                          <span className={`text-sm font-semibold uppercase mr-2 ${
                            log.action === "upgrade" ? "text-emerald-500" : "text-destructive"
                          }`}>
                            {log.action}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {meta?.paymentMethod ? `via ${meta.paymentMethod}` : ""}
                          </span>
                          {meta?.invoiceId && (
                            <p className="text-xs text-muted-foreground mt-0.5">Invoice: {meta.invoiceId}</p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground self-start sm:self-center">{dateStr}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
