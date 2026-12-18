import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Make My Date — 3D Virtual Romantic Art Exhibition & Proposal",
  description:
    "Turn your love story into a real walkable 3D virtual art exhibition and surprise someone special with a personalized animated proposal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FFF5F8] text-[#30233B] selection:bg-[#FF8FB1]/30 selection:text-[#30233B]">
        {children}
      </body>
    </html>
  );
}
