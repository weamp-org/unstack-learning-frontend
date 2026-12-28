import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Requests",
  robots: { index: false, follow: false },
};

export default function RequestsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
