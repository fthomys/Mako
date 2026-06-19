"use server";

import { redirect } from "next/navigation";
import { verifyKey, createSession } from "@/lib/auth";

export async function login(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  if (!key || !(await verifyKey(key))) {
    redirect("/login?error=1");
  }
  await createSession();
  redirect("/builder");
}
