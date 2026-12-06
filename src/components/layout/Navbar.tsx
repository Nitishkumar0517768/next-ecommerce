import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth-helpers";
import { NavbarClient } from "./NavbarClient";

async function NavbarWithUser() {
  const user = await getSessionUser();
  return <NavbarClient user={user} />;
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="h-16 border-b border-zinc-200 bg-white" />
      }
    >
      <NavbarWithUser />
    </Suspense>
  );
}
