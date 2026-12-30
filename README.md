# RevenueRescue setup
Live demo: https://revenuerescue-ai-seven.vercel.app
Related work: https://github.com/shehryarzia61-collab/finance-agent-benchmark
1. Supabase: create a NEW project. SQL Editor: paste supabase.sql and Run.
2. Copy .env.example to .env.local and fill it in (Supabase API keys; Polar sandbox token, 3 product IDs).
3. In this folder: `npm install` then `npm run dev`. Open http://localhost:3000
4. Deploy: `npx vercel@latest`, add the same variables in Vercel, then `npx vercel@latest --prod`.
5. Polar sandbox > Webhooks: URL https://YOUR-LINK/api/webhook, format Raw, select all subscription events. Put its secret in POLAR_WEBHOOK_SECRET and redeploy.
6. Supabase > Authentication > URL Configuration: set Site URL to your link.
Before selling: set a real contact email in app/legal/page.tsx, use a paid host plan, and get Polar's production approval.
Never share your keys.

## Extra features
- Run supabase_v2.sql after supabase.sql.
- Polar webhook: also select the order events.
- AI: add OPENAI_API_KEY and OPENAI_MODEL (a chat model your account can use). Without them the widget only collects messages.
- Missed calls: set APP_URL (your live link, no ending slash) and TWILIO_AUTH_TOKEN. Forward unanswered business calls to your Twilio number, and set its "A call comes in" webhook to APP_URL/api/call (POST).
- Admin page /admin: set ADMIN_USER_ID to your ID from Supabase > Authentication > Users.
- If you change a NEXT_PUBLIC_ variable, deploy again.
