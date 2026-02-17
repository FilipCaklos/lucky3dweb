import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

export async function Navbar() {
  const session = await getServerSession(authOptions);

  return (
    <header className="border-b border-black/10">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold">
          Lucky3D
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/" className="hover:underline">
            Models
          </Link>
          {session?.user ? (
            <>
              <Link href="/dashboard" className="hover:underline">
                Dashboard
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Log in
              </Link>
              <Link href="/register" className="rounded-md bg-black px-3 py-2 text-white">
                Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
