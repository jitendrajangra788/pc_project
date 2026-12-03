"use client";

import { SessionProvider } from "next-auth/react";

export default function Providers({ children }) {
  // Stable provider tree for public pages. Admin layout wraps with its own
  // SessionProvider that receives the server session (avoids hydration mismatch).
  return (
    <SessionProvider session={null} refetchOnWindowFocus={false} refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
