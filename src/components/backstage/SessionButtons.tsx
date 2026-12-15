import { signIn, signOut } from "@/auth";

const buttonClass =
  "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none";

/** Starts GitHub sign-in; only the Owner gets through (src/auth.ts). */
export const SignInButton = () => (
  <form
    action={async () => {
      "use server";
      await signIn("github", { redirectTo: "/backstage" });
    }}
  >
    <button type="submit" className={`${buttonClass} bg-gray-900 text-white hover:bg-gray-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300`}>
      Sign in with GitHub
    </button>
  </form>
);

export const SignOutButton = () => (
  <form
    action={async () => {
      "use server";
      await signOut({ redirectTo: "/" });
    }}
  >
    <button type="submit" className={`${buttonClass} text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100`}>
      Sign out
    </button>
  </form>
);
