import type {Metadata} from "next";
import {DM_Sans, Fraunces} from "next/font/google";
import {Analytics} from "@vercel/analytics/next";
import {DemoProvider} from "@/components/demo/DemoProvider";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const dmSans = DM_Sans({variable: "--font-dm-sans", subsets: ["latin"]});

export const metadata: Metadata = {
  title: {
    default: "Trajecta — Early warning and support for university students",
    template: "%s · Trajecta",
  },
  description:
    "Trajecta predicts each student's risk of failing or dropping a course from coursework, attendance and " +
    "online activity, and gives advisers what they need to step in early.",
};

export default function RootLayout({children}: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="min-h-screen">
        <DemoProvider>{children}</DemoProvider>
        <Analytics />
      </body>
    </html>
  );
}
