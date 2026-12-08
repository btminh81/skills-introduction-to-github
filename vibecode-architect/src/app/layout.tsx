import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VibeCode Architect",
  description:
    "Biến ý tưởng thô thành Bộ khung Vibe Code chuẩn để AI Coding Agent viết code nhất quán.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Chạy trước khi React hydrate để tránh nhấp nháy sai giao diện.
const themeScript = `(function(){try{var t=localStorage.getItem('vibecode-architect:theme:v1');
var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;
if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
