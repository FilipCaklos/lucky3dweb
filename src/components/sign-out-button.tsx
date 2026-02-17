"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-md border border-white/20 bg-white/5 px-3 py-2 text-sm text-slate-100 hover:bg-white/10"
    >
      Sign out
    </button>
  );
}
