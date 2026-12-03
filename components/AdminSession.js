"use client";

import { SessionProvider } from "next-auth/react";

export default function AdminSession({ session, children }) {
  return (
    <SessionProvider session={session || null} refetchOnWindowFocus refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
