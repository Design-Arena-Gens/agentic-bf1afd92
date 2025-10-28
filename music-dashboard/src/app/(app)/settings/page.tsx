import { getUserFromCookies } from "@/lib/auth";
import SettingsPanel from "@/components/settings/settings-panel";

export default async function SettingsPage() {
  const user = await getUserFromCookies();
  if (!user) {
    return null;
  }
  return <SettingsPanel user={user} />;
}
