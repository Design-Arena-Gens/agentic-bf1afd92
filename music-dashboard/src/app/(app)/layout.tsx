import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/navigation/sidebar";
import { TopBar } from "@/components/navigation/top-bar";
import { getUserFromCookies } from "@/lib/auth";
import { getAllReleases, getReleasesForUser } from "@/lib/store";
import { ReleaseStatus } from "@/lib/types";

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getUserFromCookies();
  if (!user) {
    redirect("/login");
  }

  const releases =
    user.role === "admin" ? getAllReleases() : getReleasesForUser(user);
  const countByStatus = releases.reduce(
    (acc, release) => {
      acc[release.status] = (acc[release.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<ReleaseStatus, number>,
  );

  const badges: Record<string, string | number> = {};
  if (countByStatus["under_review"]) {
    badges["/releases"] = countByStatus["under_review"];
  }
  if (user.role === "admin" && countByStatus["under_review"]) {
    badges["/admin"] = countByStatus["under_review"];
  }
  if ((user.role === "artist" || user.role === "label") && countByStatus["draft"]) {
    badges["/upload"] = `+${countByStatus["draft"]}`;
  }

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Sidebar role={user.role} badges={badges} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar user={user} />
        <main className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.1),_transparent)] px-8 py-8">
          <div className="mx-auto max-w-7xl space-y-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
