import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pagewise · Student",
  description: "Ask your NCERT textbooks and see the page behind every answer",
};

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
