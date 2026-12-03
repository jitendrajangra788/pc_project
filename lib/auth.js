import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./prisma";
import { authConfig } from "./auth.config";

// Guard: a local .env uploaded to Vercel used to force AUTH_URL=http://localhost:3000,
// which broke secure cookies and admin login on https://skypc.vercel.app.
if (process.env.VERCEL) {
  const authUrl = String(process.env.AUTH_URL || process.env.NEXTAUTH_URL || "");
  if (/localhost|127\.0\.0\.1/i.test(authUrl)) {
    delete process.env.AUTH_URL;
    delete process.env.NEXTAUTH_URL;
  }
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  // Never inherit local AUTH_URL=http://localhost from an uploaded .env on Vercel.
  trustHost: true,
  useSecureCookies: process.env.NODE_ENV === "production",
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        try {
          const user = await prisma.adminUser.findUnique({
            where: { email: parsed.data.email.toLowerCase() }
          });
          if (!user) return null;

          const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
          if (!ok) return null;

          return {
            id: user.id,
            email: user.email,
            name: user.name || "Admin",
            role: user.role
          };
        } catch (error) {
          console.error("admin authorize failed", error);
          return null;
        }
      }
    })
  ]
});
