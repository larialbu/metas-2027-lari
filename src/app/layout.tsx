import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "metas.laricode — 2027",
  description: "Espaço pessoal de organização para 2027 por Larissa Albuquerque",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#faf8f4] text-[#141923] antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
