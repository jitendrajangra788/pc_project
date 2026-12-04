"use client";

import { SessionProvider } from "next-auth/react";

export default function Providers({ children }) {
  // Public pages: no session polling. Admin layout adds its own SessionProvider.
  return (
    <SessionProvider
      session={null}
      refetchOnWindowFocus={false}
      refetchInterval={0}
      refetchWhenOffline={false}
    >
      {children}
    </SessionProvider>
  );
}
