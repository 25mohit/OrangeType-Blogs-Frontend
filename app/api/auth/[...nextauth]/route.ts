import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import GitLabProvider from "next-auth/providers/gitlab";
import TwitterProvider from "next-auth/providers/twitter";
import type { JWT } from "next-auth/jwt";

const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET || "";
const githubClientId = process.env.GITHUB_CLIENT_ID || process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || "";
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET || process.env.NEXT_PUBLIC_GITHUB_CLIENT_SECRET || "";
const gitlabClientId = process.env.GITLAB_CLIENT_ID || process.env.NEXT_PUBLIC_GITLAB_CLIENT_ID || "";
const gitlabClientSecret = process.env.GITLAB_CLIENT_SECRET || process.env.NEXT_PUBLIC_GITLAB_CLIENT_SECRET || "";
const twitterClientId = process.env.TWITTER_CLIENT_ID || process.env.NEXT_PUBLIC_TWITTER_CLIENT_ID || "";
const twitterClientSecret = process.env.TWITTER_CLIENT_SECRET || process.env.NEXT_PUBLIC_TWITTER_CLIENT_SECRET || "";
const nextAuthSecret = process.env.NEXTAUTH_SECRET || process.env.NEXT_PUBLIC_SECRET || "";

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

const handler = NextAuth({
  debug: true,
  providers: [
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    }),
    GitHubProvider({
      clientId: githubClientId,
      clientSecret: githubClientSecret,
    }),
    GitLabProvider({
      clientId: gitlabClientId,
      clientSecret: gitlabClientSecret,
    }),
    TwitterProvider({
      clientId: twitterClientId,
      clientSecret: twitterClientSecret,
      version: "2.0",
    }),
  ],
  secret: nextAuthSecret,
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account, user }) {
      if (account) {
        token.provider = account.provider;
        token.providerId = account.providerAccountId;
      }

      if (user) {
        token.email = user.email;
        token.name = user.name;
        token.image = user.image;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.provider = token.provider as string;
        session.user.providerId = token.providerId as string;
      }

      return session;
    },
  },
});

export { handler as GET, handler as POST };
