import NextAuth, { type NextAuthConfig, type Session } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { normalizeEmail, sanitizeCallbackUrl } from "@/lib/auth-validation";
import { checkRateLimit } from "@/lib/rate-limit";

const googleClientId = process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID ?? "";
const googleClientSecret = process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET ?? "";

export const isGoogleAuthConfigured = Boolean(googleClientId && googleClientSecret);

// Constant-time comparison to prevent timing attacks
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    ...(isGoogleAuthConfigured
      ? [
          Google({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          }),
        ]
      : []),
    Credentials({
      name: "Correo y contraseña",
      credentials: {
        email: { label: "Correo electrónico", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials: Partial<Record<"email" | "password", unknown>>) {
        const rawEmail = typeof credentials?.email === "string" ? credentials.email : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";

        const email = normalizeEmail(rawEmail);
        if (!email || !password) {
          return null;
        }

        // IP-based rate limit (stricter)
        // Note: We don't have access to request IP here directly in NextAuth authorize
        // The IP rate limit is enforced in the route wrapper (src/app/api/auth/[...nextauth]/route.ts)

        // Email-based rate limit
        const emailRl = checkRateLimit(`auth-email:${email}`, 5, 15 * 60_000); // 5 per 15 min
        if (!emailRl.allowed) {
          // Constant-time delay to prevent timing enumeration
          await new Promise(resolve => setTimeout(resolve, 100));
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        // Always perform hash comparison (constant-time) even if user not found
        // to prevent timing-based email enumeration
        const dummyHash = '$2a$12$dummyhashdummyhashdummyhashdummyhashdummyhashdummyhashdummy';
        const targetHash = user?.passwordHash ?? dummyHash;
        const isValid = await bcrypt.compare(password, targetHash);

        if (!user || !user.passwordHash || !isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({
      token,
      user,
      trigger,
      session,
    }: {
      token: Record<string, unknown>;
      user?: { id?: string; role?: "CUSTOMER" | "ADMIN" };
      trigger?: "signIn" | "signUp" | "update";
      session?: unknown;
    }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "CUSTOMER";
        token.authTime = Date.now();
      }

      if (
        trigger === "update" &&
        session &&
        typeof session === "object" &&
        "name" in session &&
        typeof (session as { name?: unknown }).name === "string"
      ) {
        token.name = (session as { name: string }).name;
      }

      if (token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: String(token.id) },
          select: { role: true, passwordChangedAt: true },
        });
        if (!dbUser) {
          return null;
        }
        if (
          dbUser.passwordChangedAt &&
          typeof token.authTime === "number" &&
          dbUser.passwordChangedAt.getTime() > token.authTime
        ) {
          return null;
        }
        token.role = dbUser.role;
      }

      return token;
    },
    async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
      if (url.startsWith("/")) {
        return `${baseUrl}${sanitizeCallbackUrl(url)}`;
      }
      try {
        const parsed = new URL(url);
        if (parsed.origin === baseUrl) {
          return url;
        }
      } catch {
        // Fall back to baseUrl below
      }
      return `${baseUrl}/cuenta`;
    },
    async session({
      session,
      token,
    }: {
      session: Session;
      token: Record<string, unknown>;
    }) {
      if (session.user) {
        session.user.id = String(token.id ?? token.sub ?? "");
        session.user.role = (token.role as "CUSTOMER" | "ADMIN") ?? "CUSTOMER";
      }
      return session;
    },
  },
  trustHost: true,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
