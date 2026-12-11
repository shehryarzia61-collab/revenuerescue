import { createPolar } from "@polar-sh/sdk/2026-10";
import { db } from "../../../lib/db";
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data } = await db().auth.getUser(token);
  if (!token || !data.user) return Response.json({ error: "Please log in again." }, { status: 401 });
  if (!process.env.POLAR_ACCESS_TOKEN) return Response.json({ error: "Payments are not configured yet." }, { status: 503 });
  const { plan } = await req.json();
  const polar = createPolar({ accessToken: process.env.POLAR_ACCESS_TOKEN, environment: process.env.POLAR_ENVIRONMENT === "production" ? "production" : "sandbox" });
  const origin = new URL(req.url).origin;
  try {
    if (!plan) return Response.json({ url: (await polar.customerSessions.create({ external_customer_id: data.user.id })).customer_portal_url });
    const product = ({ starter: process.env.POLAR_PRODUCT_STARTER, growth: process.env.POLAR_PRODUCT_GROWTH, pro: process.env.POLAR_PRODUCT_PRO } as Record<string, string | undefined>)[plan];
    if (!product) return Response.json({ error: "That plan is not configured." }, { status: 400 });
    const checkout = await polar.checkouts.create({ products: [product], external_customer_id: data.user.id, customer_email: data.user.email, success_url: origin + "/dashboard" });
    return Response.json({ url: checkout.url });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Polar could not open billing. Check your Polar settings." }, { status: 502 });
  }
}
