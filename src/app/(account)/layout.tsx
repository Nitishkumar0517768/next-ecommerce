import { Suspense } from "react";
import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

async function AccountGuard({ children }: { children: React.ReactNode }) {
  const user = await requireUserOrRedirect("/orders");

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 lg:w-60">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Account
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-zinc-900">
            {user.name}
          </p>
          <p className="truncate text-xs text-zinc-500">{user.email}</p>
          <nav className="mt-4 flex flex-col gap-1">
            <Link
              href="/orders"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              My Orders
            </Link>
            <Link
              href="/wishlist"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Wishlist
            </Link>
            <Link
              href="/account"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Profile
            </Link>
          </nav>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-7xl px-4 py-10 text-sm text-zinc-500">
              Loading account...
            </div>
          }
        >
          <AccountGuard>{children}</AccountGuard>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
