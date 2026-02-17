"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-md bg-black px-3 py-2 text-sm text-white hover:opacity-90"
    >
      Sign out
    </button>
  );
}
