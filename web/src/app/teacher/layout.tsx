import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pagewise · Teacher",
  description: "See what your students ask, and manage their groups",
};

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
