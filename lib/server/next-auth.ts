import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import GitLabProvider from "next-auth/providers/gitlab";

declare module "next-auth/jwt" {
  interface JWT {
    provider?: string;
    providerId?: string;
    emailVerified?: boolean;
  }
}

declare module "next-auth" {
  interface Session {
    user?: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
      provider?: string;
      providerId?: string;
      emailVerified?: boolean;
    };
  }
}

function required(name: string) {
  const value = process.env[name];
  if (!value) console.warn(`${name} is not configured`);
  return value || "not-configured";
}

const providers: NextAuthOptions["providers"] = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }));
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(GitHubProvider({ clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET }));
}

if (process.env.GITLAB_CLIENT_ID && process.env.GITLAB_CLIENT_SECRET) {
  providers.push(GitLabProvider({ clientId: process.env.GITLAB_CLIENT_ID, clientSecret: process.env.GITLAB_CLIENT_SECRET }));
}

export const authOptions: NextAuthOptions = {
  debug: process.env.NEXTAUTH_DEBUG === "true",
  providers,
  secret: required("NEXTAUTH_SECRET"),
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, user, profile }) {
      if (account) {
        token.provider = account.provider;
        token.providerId = account.providerAccountId;
        token.emailVerified = account.provider === "google"
          && (profile as { email_verified?: boolean } | undefined)?.email_verified === true;
      }
      if (user) {
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.provider = token.provider;
        session.user.providerId = token.providerId;
        session.user.emailVerified = token.emailVerified;
      }
      return session;
    }
  },
  pages: { signIn: "/login", error: "/login" }
};
