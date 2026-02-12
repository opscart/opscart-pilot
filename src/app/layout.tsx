import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpsCart Pilot",
  description: "AI-Powered Kubernetes Workflow Designer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
