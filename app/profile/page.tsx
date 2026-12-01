"use client";

import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <p>Loading session...</p>;
  }

  if (!session) {
    return <p>You are not logged in!</p>;
  }

  return (
    <div className="p-8">
      <h1>Welcome, {session.user.name}!</h1>
      <p>Email: {session.user.email}</p>
    </div>
  );
}
