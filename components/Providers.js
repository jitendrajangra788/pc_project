"use client";

import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";

export default function Providers({ children }) {
  const pathname = usePathname() || "";
  const isAdmin = pathname.startsWith("/admin");

  // Always keep the same provider tree to avoid hydration mismatches.
  // On public pages pass session={null} so next-auth does not fetch.
  return (
    <SessionProvider
      session={isAdmin ? undefined : null}
      refetchOnWindowFocus={isAdmin}
      refetchInterval={0}
    >
      {children}
    </SessionProvider>
  );
}
