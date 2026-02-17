import "server-only";

import type { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";

import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { encryptAccessToken } from "@/lib/crypto";

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  providers: [
    GithubProvider({
      clientId: githubClientId ?? "",
      clientSecret: githubClientSecret ?? "",
      authorization: {
        params: {
          scope: "read:user user:email repo",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile, user }) {
      if (account?.provider === "github" && account.access_token) {
        const githubProfile = profile as Record<string, unknown> | undefined;
        const githubIdRaw = githubProfile?.id;
        const usernameRaw = githubProfile?.login;

        const githubId =
          typeof githubIdRaw === "number" || typeof githubIdRaw === "string"
            ? String(githubIdRaw)
            : undefined;
        const username = typeof usernameRaw === "string" ? usernameRaw : undefined;

        if (githubId && username) {
          const convex = getConvexClient();
          await convex.mutation(convexFunctions.users.upsert, {
            githubId,
            username,
            name: user.name ?? undefined,
            avatarUrl: user.image ?? undefined,
            email: user.email ?? undefined,
            bio: typeof githubProfile?.bio === "string" ? githubProfile.bio : undefined,
            accessTokenEnc: encryptAccessToken(account.access_token),
          });

          token.githubId = githubId;
          token.username = username;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.githubId = typeof token.githubId === "string" ? token.githubId : "";
        session.user.username = typeof token.username === "string" ? token.username : "";
      }
      return session;
    },
  },
};
