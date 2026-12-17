"use client";

import { api } from "@/lib/api";

export async function signOut(to: string) {
  try { await api("/auth/logout", { method: "POST" }); } catch { /* already signed out */ }
  window.location.replace(to);
}

/** Ends every session this user has, on every device. */
export async function signOutEverywhere(to: string) {
  try { await api("/auth/logout-all", { method: "POST" }); } catch { /* already signed out */ }
  window.location.replace(to);
}
