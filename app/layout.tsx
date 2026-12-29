import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "EV CONNECT", template: "%s · EV CONNECT" },
  description: "A marketplace connecting EV drivers with places that offer charging.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<Toaster richColors position="top-center" /></body>
    </html>
  );
}
