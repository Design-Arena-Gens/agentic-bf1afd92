import { redirect } from "next/navigation";
import { getUserFromCookies } from "@/lib/auth";
import UploadReleaseForm from "@/components/upload/upload-release-form";

export default async function UploadPage() {
  const user = await getUserFromCookies();
  if (!user) {
    return null;
  }
  if (user.role === "admin") {
    redirect("/dashboard");
  }

  return <UploadReleaseForm />;
}
