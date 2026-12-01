"use client";

import { useActionState } from "react";
import {
  revokeOtherSessionsAction,
  revokeSessionAction,
} from "./actions";

type SessionInfo = {
  id: string;
  createdAt: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
  isCurrent: boolean;
};

type SessionActionState = {
  error: boolean;
  message: string;
};

const initialState: SessionActionState = { error: false, message: "" };

function ActionMessage({ state }: { state: SessionActionState }) {
  if (!state.message) {
    return null;
  }

  return (
    <p
      role={state.error ? "alert" : "status"}
      className={`mt-2 text-sm ${state.error ? "text-red-700" : "text-green-700"}`}
    >
      {state.message}
    </p>
  );
}

function RevokeOtherSessions() {
  const [state, formAction, pending] = useActionState(
    revokeOtherSessionsAction,
    initialState,
  );

  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Revoking..." : "Log out other devices"}
      </button>
      <ActionMessage state={state} />
    </form>
  );
}

function SessionRow({ session }: { session: SessionInfo }) {
  const [state, formAction, pending] = useActionState(
    revokeSessionAction,
    initialState,
  );

  return (
    <li className="rounded-lg border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">
            {session.isCurrent ? "This device (current session)" : "Active session"}
          </h2>
          <p className="mt-1 break-all text-sm text-gray-700">
            {session.userAgent || "Device details unavailable"}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            IP: {session.ipAddress || "Unavailable"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Started: {session.createdAt} · Expires: {session.expiresAt}
          </p>
        </div>

        <form action={formAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <button
            type="submit"
            disabled={pending || session.isCurrent}
            className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Revoking..." : "Revoke session"}
          </button>
        </form>
      </div>
      <ActionMessage state={state} />
    </li>
  );
}

export default function SessionManager({
  sessions,
}: {
  sessions: SessionInfo[];
}) {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Active sessions</h1>
          <p className="mt-2 text-gray-600">
            Review devices signed in to your account and revoke sessions you
            no longer recognize.
          </p>
        </div>
        <RevokeOtherSessions />
      </header>

      {sessions.length === 0 ? (
        <p>No active sessions were found.</p>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => (
            <SessionRow key={session.id} session={session} />
          ))}
        </ul>
      )}
    </main>
  );
}
