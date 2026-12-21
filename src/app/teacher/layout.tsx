import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teacher",
  robots: { index: false, follow: false },
};

export default function TeacherLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
