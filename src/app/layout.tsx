import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 万物收藏知识库",
  description: "收藏链接、文字、截图，让 AI 帮你整理知识",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full bg-background text-foreground antialiased">
        {children}
        <Toaster richColors closeButton />
      </body>
    </html>
  );
}
