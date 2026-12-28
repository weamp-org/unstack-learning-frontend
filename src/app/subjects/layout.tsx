import type { Metadata } from "next";

import { publicPageMetadata } from "@/lib/seo";

const TITLE = "Subjects";
const DESCRIPTION =
  "Subjects Unstack Learning can help with. Pick one to request help and meet a teacher on any meeting platform.";

export const metadata: Metadata = publicPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/subjects",
});

export default function SubjectsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
