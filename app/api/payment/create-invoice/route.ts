import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { createXenditInvoice } from "@/lib/xendit";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const timestamp = Date.now();
    const externalId = `upgrade-${session.userId}-${timestamp}`;

    const { invoiceUrl } = await createXenditInvoice({
      externalId,
      amount: 99000,
      payerEmail: session.email,
      description: "Next Xendit Pro Upgrade",
    });

    return NextResponse.json({ invoiceUrl });
  } catch (error: any) {
    console.error("Create invoice endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create invoice" },
      { status: 500 }
    );
  }
}
