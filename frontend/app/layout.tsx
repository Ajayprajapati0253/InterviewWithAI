import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DeviceSetupProvider } from "@/contexts/DeviceSetupContext";

export const metadata: Metadata = {
  title: "InterviewAI | Practice for Top Roles",
  description:
    "Get interview-ready with AI-powered mock interviews. Practice for software engineering, data analyst, QA, and more.",
  openGraph: {
    title: "InterviewAI | Practice for Top Roles",
    description:
      "Get interview-ready with AI-powered mock interviews. Practice for software engineering, data analyst, QA, and more.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-50 flex flex-col">
        <DeviceSetupProvider>
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
        </DeviceSetupProvider>
      </body>
    </html>
  );
}
