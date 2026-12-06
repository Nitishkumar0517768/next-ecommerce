import { Suspense } from "react";
import { requireUserOrRedirect } from "@/lib/auth-helpers";

async function ProfileContent() {
  const user = await requireUserOrRedirect("/account");

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6">
      <h1 className="text-2xl font-bold text-zinc-900">My Profile</h1>
      <dl className="mt-6 space-y-4 text-sm">
        <div>
          <dt className="text-zinc-500">Full Name</dt>
          <dd className="mt-0.5 font-semibold text-zinc-900">{user.name}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Email</dt>
          <dd className="mt-0.5 font-semibold text-zinc-900">{user.email}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Role</dt>
          <dd className="mt-0.5 inline-block rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-800">
            {user.role}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="h-48 animate-pulse rounded-xl border border-zinc-200 bg-white" />
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
