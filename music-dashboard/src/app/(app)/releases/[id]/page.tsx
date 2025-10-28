import { notFound } from "next/navigation";
import { getUserFromCookies } from "@/lib/auth";
import { findReleaseById } from "@/lib/store";
import ReleaseDetail from "@/components/releases/release-detail";

export default async function ReleaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUserFromCookies();
  if (!user) {
    return null;
  }

  const release = findReleaseById(id);
  if (!release) {
    notFound();
  }

  const canEdit = user.role === "admin" || release.ownerId === user.id;
  const isAdmin = user.role === "admin";

  return <ReleaseDetail release={release} canEdit={canEdit} isAdmin={isAdmin} />;
}
