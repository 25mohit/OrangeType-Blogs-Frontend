import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import GitLabProvider from "next-auth/providers/gitlab";

declare module "next-auth/jwt" {
  interface JWT {
    provider?: string;
    providerId?: string;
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
    };
  }
}

function required(name: string) {
  const value = process.env[name];
  if (!value) console.warn(`${name} is not configured`);
  return value || "not-configured";
}

export const authOptions: NextAuthOptions = {
  debug: process.env.NODE_ENV === "development",
  providers: [
    GoogleProvider({ clientId: required("GOOGLE_CLIENT_ID"), clientSecret: required("GOOGLE_CLIENT_SECRET") }),
    GitHubProvider({ clientId: required("GITHUB_CLIENT_ID"), clientSecret: required("GITHUB_CLIENT_SECRET") }),
    GitLabProvider({ clientId: required("GITLAB_CLIENT_ID"), clientSecret: required("GITLAB_CLIENT_SECRET") })
  ],
  secret: required("NEXTAUTH_SECRET"),
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, user }) {
      if (account) {
        token.provider = account.provider;
        token.providerId = account.providerAccountId;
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
      }
      return session;
    }
  },
  pages: { signIn: "/login", error: "/login" }
};
