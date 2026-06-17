"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";

export function CancelButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel your Pro plan and return to the Free plan?")) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payment/cancel", {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Failed to cancel plan");
      }

      router.refresh();
    } catch (err) {
      alert("Error canceling plan. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleCancel} disabled={loading} variant="destructive" className="w-full">
      {loading ? "Downgrading..." : "Cancel Pro Subscription"}
    </Button>
  );
}
