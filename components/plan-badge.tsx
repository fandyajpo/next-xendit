import { cn } from "@/lib/utils";

interface PlanBadgeProps {
  plan: "free" | "pro";
}

export function PlanBadge({ plan }: PlanBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wider",
        plan === "pro"
          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
          : "bg-muted text-muted-foreground border border-border"
      )}
    >
      {plan}
    </span>
  );
}
