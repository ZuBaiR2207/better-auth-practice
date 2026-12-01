import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getSession } from "@/lib/auth-server";
import SessionManager from "./session-manager";

export default function SessionsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading active sessions...</p>}>
      <SessionsContent />
    </Suspense>
  );
}

async function SessionsContent() {
  const currentSession = await getSession();

  if (!currentSession) {
    redirect("/login");
  }

  const sessions = await auth.api.listSessions({
    headers: await headers(),
  });

  return (
    <SessionManager
      sessions={sessions.map((session) => ({
        id: session.id,
        createdAt: session.createdAt.toLocaleString(),
        expiresAt: session.expiresAt.toLocaleString(),
        ipAddress: session.ipAddress ?? null,
        userAgent: session.userAgent ?? null,
        isCurrent: session.id === currentSession.session.id,
      }))}
    />
  );
}
