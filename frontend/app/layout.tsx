import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Syne } from "next/font/google";

import { DemoProvider } from "@/components/demo/DemoProvider";
import "./globals.css";

const syne = Syne({ variable: "--font-syne", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Acadex — Early warning and support for university students",
    template: "%s · Acadex",
  },
  description:
    "Acadex predicts each student's risk of failing or dropping a course from coursework, attendance and " +
    "online activity, and gives advisors what they need to step in early.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-grid-pattern">
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
