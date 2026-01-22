import type { Metadata } from "next";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "MailForge Dashboard",
  description: "Resend-like email API dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif" }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
