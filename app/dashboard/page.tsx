import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-server";
import LogoutButton from "./logout-button";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Checking session...</p>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="p-8">
      <h1>Welcome, {session.user.name}!</h1>
      <p>Email: {session.user.email}</p>
      <nav className="mt-4 flex gap-4">
        <a href="/posts" className="text-blue-700 hover:underline">
          Posts
        </a>
        <a href="/sessions" className="text-blue-700 hover:underline">
          Manage active sessions
        </a>
      </nav>
      <LogoutButton />
    </div>
  );
}