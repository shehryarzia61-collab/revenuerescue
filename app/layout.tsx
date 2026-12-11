import "./globals.css";
export const metadata = { title: "RevenueRescue AI", description: "Lead follow-up for US home-service businesses" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en-US"><head><link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;600&family=Barlow+Condensed:wght@700&display=swap" rel="stylesheet" /></head>
    <body><nav><a href="/"><b>RevenueRescue</b></a><span><a href="/dashboard">Dashboard</a> <a href="/inbox">Inbox</a> <a href="/settings">Settings</a> <a href="/login">Log in</a></span></nav>
    <main>{children}</main><footer><a href="/legal">Privacy and terms</a></footer></body></html>);
}
