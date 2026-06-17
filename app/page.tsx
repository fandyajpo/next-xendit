import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
        <div className="max-w-xl flex flex-col gap-6">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
            SaaS MVP Foundation
          </h1>
          <p className="text-lg text-muted-foreground">
            A production-ready starting point with Next.js App Router, SQLite database storage, Drizzle ORM, and integrated Xendit payments.
          </p>
          <div className="flex justify-center gap-4 mt-2">
            <Link href="/dashboard">
              <Button size="lg">Go to Dashboard</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
