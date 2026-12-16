import { notFound } from "next/navigation";
import { parseBackstageSite, parseView } from "@/components/backstage/backstageHref";
import { Dashboard } from "@/components/backstage/Dashboard";
import { SignInButton, SignOutButton } from "@/components/backstage/SessionButtons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ownerAccess } from "@/lib/backstage/ownerAccess";
import { parseRange } from "@/lib/backstage/parseRange";
import { readDashboard } from "@/lib/backstage/readDashboard";
import { readVisits } from "@/lib/backstage/readVisits";

interface BackstagePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * The Owner's analytics. Signed out: a sign-in button. Anyone but the Owner:
 * a 404. The Owner: the dashboard for the Site in `?site=` (the Owner's by
 * default) and `?range=`, optionally `?source=`, on the tab in `?view=`.
 */
export default async function BackstagePage({ searchParams }: BackstagePageProps) {
  const access = await ownerAccess();
  if (access === "not-found") notFound();

  if (access === "sign-in") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
        <h1 className="text-2xl font-semibold">Backstage</h1>
        <SignInButton />
      </main>
    );
  }

  const params = await searchParams;
  const now = new Date();
  const site = parseBackstageSite(params.site);
  const range = parseRange(params.range, now);
  const source = Array.isArray(params.source) ? params.source[0] : params.source;
  const [data, visits] = await Promise.all([
    readDashboard({ range, site, source }),
    readVisits({ range, site, source }),
  ]);

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 md:p-10">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-lg font-semibold">Backstage</h1>
        <div className="flex items-center gap-2">
          <ThemeToggle labelLight="Switch to light mode" labelDark="Switch to dark mode" />
          <SignOutButton />
        </div>
      </header>
      <Dashboard site={site} data={data} visits={visits} range={range.key} source={source} view={parseView(params.view)} now={now} />
    </main>
  );
}
