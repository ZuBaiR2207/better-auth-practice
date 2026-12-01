"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSession } from "@/lib/auth-server";

type SessionActionState = {
  error: boolean;
  message: string;
};

async function getAuthenticatedRequest() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  return { session, requestHeaders: await headers() };
}

export async function revokeSessionAction(
  _previousState: SessionActionState,
  formData: FormData,
): Promise<SessionActionState> {
  const sessionId = formData.get("sessionId");

  if (typeof sessionId !== "string" || !sessionId) {
    return { error: true, message: "Choose an active session to revoke." };
  }

  const request = await getAuthenticatedRequest();

  if (!request) {
    return { error: true, message: "Sign in to manage your sessions." };
  }

  const sessions = await auth.api.listSessions({
    headers: request.requestHeaders,
  });
  const targetSession = sessions.find((session) => session.id === sessionId);

  if (!targetSession) {
    return {
      error: true,
      message: "That session is no longer active or does not belong to you.",
    };
  }

  if (targetSession.id === request.session.session.id) {
    return {
      error: true,
      message: "Use the logout button to end your current session.",
    };
  }

  const result = await auth.api.revokeSession({
    body: { token: targetSession.token },
    headers: request.requestHeaders,
  });

  if (!result.status) {
    return { error: true, message: "The session could not be revoked." };
  }

  revalidatePath("/sessions");
  return { error: false, message: "Session revoked." };
}

export async function revokeOtherSessionsAction(
  previousState: SessionActionState,
): Promise<SessionActionState> {
  void previousState;
  const request = await getAuthenticatedRequest();

  if (!request) {
    return { error: true, message: "Sign in to manage your sessions." };
  }

  const result = await auth.api.revokeOtherSessions({
    headers: request.requestHeaders,
  });

  if (!result.status) {
    return { error: true, message: "Other sessions could not be revoked." };
  }

  revalidatePath("/sessions");
  return { error: false, message: "All other sessions have been revoked." };
}
