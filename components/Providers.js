"use client";

import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";

export default function Providers({ children }) {
  const pathname = usePathname() || "";
  const needsSession = pathname.startsWith("/admin");

  if (!needsSession) return children;

  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
