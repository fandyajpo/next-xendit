export interface CreateInvoicePayload {
  externalId: string;
  amount: number;
  payerEmail: string;
  description: string;
}

export interface CreateInvoiceResponse {
  invoiceUrl: string;
  invoiceId: string;
}

export async function createXenditInvoice(payload: CreateInvoicePayload): Promise<CreateInvoiceResponse> {
  const secretKey = process.env.XENDIT_SECRET_KEY;
  if (!secretKey) {
    throw new Error("XENDIT_SECRET_KEY env variable is not defined");
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Base64 encode secret key (Basic auth requires apiKey as username, empty password)
  const authHeader = "Basic " + Buffer.from(`${secretKey}:`).toString("base64");

  const res = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      "Authorization": authHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      external_id: payload.externalId,
      amount: payload.amount,
      payer_email: payload.payerEmail,
      description: payload.description,
      currency: "IDR",
      success_redirect_url: `${appUrl}/dashboard?payment=success`,
      failure_redirect_url: `${appUrl}/dashboard?payment=failed`,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Xendit API error response:", errorText);
    throw new Error(`Xendit API returned status ${res.status}: ${errorText}`);
  }

  const data = await res.json();
  return {
    invoiceUrl: data.invoice_url,
    invoiceId: data.id,
  };
}
