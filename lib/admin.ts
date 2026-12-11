import { createClient } from "@supabase/supabase-js";
import { db } from "./db";
export const admin = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
export async function userFrom(req: Request) {
  const t = req.headers.get("authorization")?.replace("Bearer ", "");
  return t ? (await db().auth.getUser(t)).data.user : null;
}
