import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import "../admin-styles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editor · Mako",
  robots: { index: false, follow: false },
};

export default async function BuilderLayout({ children }: { children: React.ReactNode }) {
  if (!(await getSession())) redirect("/login");
  return <>{children}</>;
}
