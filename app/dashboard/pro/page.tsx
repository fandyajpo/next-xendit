import { requirePro } from "@/lib/auth";
import { Navbar } from "@/components/navbar";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

export default async function ProPage() {
  const user = await requirePro();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 p-6 md:p-10 max-w-4xl mx-auto w-full">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold tracking-tight text-emerald-500">Premium Area</h1>
            <p className="text-muted-foreground">
              Exclusive space restricted to Pro subscribers.
            </p>
          </div>

          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardHeader>
              <CardTitle>Welcome to the Pro Sandbox</CardTitle>
              <CardDescription>
                Your user account ({user.email}) successfully passed the requirePro access guard check.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                This route is fully secured using server-side access control. Any user with a default plan level of &quot;free&quot; is automatically bounced back to the primary dashboard view.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
