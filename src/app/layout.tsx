import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NextUp",
  description: "YouTube 다음 콘텐츠 추천기",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
