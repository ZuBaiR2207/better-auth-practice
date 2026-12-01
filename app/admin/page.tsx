import { Suspense } from "react";
import { getSession } from "@/lib/auth-server";
import { redirect } from "next/navigation";


export default function AdminPage() {
  return (
    <Suspense fallback={<p>Checking administrator access...</p>}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p>Welcome, {session.user.name}!</p>
      <p>Role: {session.user.role}</p>
      <p className="mt-4">You have administrator access.</p>
    </div>
  );
}
