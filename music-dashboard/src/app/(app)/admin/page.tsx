import { redirect } from "next/navigation";
import { getUserFromCookies } from "@/lib/auth";
import AdminPanel from "@/components/admin/admin-panel";

export default async function AdminPage() {
  const user = await getUserFromCookies();
  if (!user) {
    return null;
  }
  if (user.role !== "admin") {
    redirect("/dashboard");
  }
  return <AdminPanel />;
}
