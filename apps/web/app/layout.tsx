import type { Metadata, Viewport } from "next";
import { APP } from "@repo/types";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: APP.name, template: `%s · ${APP.name}` },
  description: APP.tagline,
};

export const viewport: Viewport = { themeColor: "#f7f8f7" };

// Light by default. Dark mode only when the user has turned it on with the
// toggle. Runs before paint so there is no flash. Only this preference is kept
// in the browser; nothing about the user.
const themeScript = `(function(){try{document.documentElement.dataset.theme=localStorage.getItem("theme")==="dark"?"dark":"light"}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
