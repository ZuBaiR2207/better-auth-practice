import { Suspense } from "react";
import { getSession } from "@/lib/auth-server";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default function ModeratorPage() {
  return (
    <Suspense fallback={<p>Checking moderator access...</p>}>
      <ModeratorContent />
    </Suspense>
  );
}

async function ModeratorContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const result = await auth.api.userHasPermission({
    body: {
      userId: session.user.id,
      permissions: {
        post: ["create"],
      },
    },
  });

  if (!result.success) {
    redirect("/dashboard");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Moderator Dashboard</h1>
      <p>Welcome, {session.user.name}!</p>
      <p>You have permission to create posts.</p>
    </div>
  );
}
