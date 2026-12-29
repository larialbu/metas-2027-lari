import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/AppShell";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "metas.laricode — 2027",
  description: "Espaço pessoal de organização para 2027 por Larissa Albuquerque",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Metas 2027",
  },
};

export const viewport: Viewport = {
  themeColor: "#141923",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#faf8f4] text-[#141923] antialiased">
        <PwaRegister />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
