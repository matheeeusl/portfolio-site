import NextAuth from "next-auth";
import type { DefaultSession, Profile } from "next-auth";
import GitHub from "next-auth/providers/github";
// Loaded so the JWT augmentation below has a module to extend.
import type {} from "next-auth/jwt";
import { backstageAccess } from "@/lib/backstage/backstageAccess";

declare module "next-auth" {
  interface Session {
    user: {
      /** The GitHub account's numeric id, as a string: what OWNER_GITHUB_ID names. */
      githubId?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    githubId?: string;
  }
}

/** GitHub sends its numeric account id as a number, though the type says string. */
function githubIdOf(profile: Profile | undefined): string | undefined {
  const id = profile?.id;
  return id === undefined || id === null ? undefined : String(id);
}

/**
 * Sign-in for Backstage only: GitHub, JWT sessions (no database tables), and
 * only the Owner gets a session. Reads AUTH_SECRET, AUTH_GITHUB_ID and
 * AUTH_GITHUB_SECRET; the Owner is OWNER_GITHUB_ID.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    // GitHub's sign-in callback names its issuer (RFC 9207) and Auth.js checks
    // it; @auth/core before 0.41.3 leaves it unset and refuses every callback.
    GitHub({ issuer: "https://github.com/login/oauth" }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/backstage",
    // A refused sign-in (anyone but the Owner) lands on a 404.
    error: "/backstage/denied",
  },
  callbacks: {
    signIn: ({ profile }) =>
      backstageAccess({ user: { githubId: githubIdOf(profile) } }, process.env.OWNER_GITHUB_ID) ===
      "dashboard",
    jwt({ token, profile }) {
      if (profile) token.githubId = githubIdOf(profile);
      return token;
    },
    session: ({ session, token }) => ({
      ...session,
      user: { ...session.user, githubId: token.githubId },
    }),
  },
});
