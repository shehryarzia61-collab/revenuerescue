import { admin, userFrom } from "../../../lib/admin";
export async function DELETE(req: Request) {
  const user = await userFrom(req);
  if (!user) return new Response("Log in again.", { status: 401 });
  const a = admin();
  const { data } = await a.from("rr_subscriptions").select("status").eq("user_id", user.id).maybeSingle();
  if (data && !["canceled", "incomplete_expired"].includes(data.status)) return new Response("Cancel your subscription first, and delete after it ends.", { status: 409 });
  const { error } = await a.auth.admin.deleteUser(user.id);
  return new Response(error ? "Could not delete." : "OK", { status: error ? 500 : 200 });
}
