import { Suspense } from "react";
import { getSession } from "@/lib/auth-server";
import { redirect } from "next/navigation";

export default function SettingsPage() {
  return (
    <Suspense fallback={<p>Loading account settings...</p>}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Account Settings</h1>
      <p>Welcome, {session.user.name}!</p>
      <p>Email: {session.user.email}</p>
    </div>
  );
}
