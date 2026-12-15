import { auth } from "@/auth";
import { backstageAccess } from "./backstageAccess";
import type { BackstageAccess } from "./backstageAccess";

/** What the current request's session may see at Backstage. Server-side only. */
export async function ownerAccess(): Promise<BackstageAccess> {
  return backstageAccess(await auth(), process.env.OWNER_GITHUB_ID);
}
