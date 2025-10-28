import { getUserFromCookies } from "@/lib/auth";
import ReleasesView from "@/components/releases/releases-view";

export default async function ReleasesPage() {
  const user = await getUserFromCookies();
  if (!user) {
    return null;
  }

  return <ReleasesView role={user.role} />;
}
