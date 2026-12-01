"use client";

import { useActionState } from "react";
import { managePost } from "./actions";

type EditablePost = {
  id: string;
  title: string;
  content: string;
};

type PostFormProps = {
  post?: EditablePost;
  canDelete?: boolean;
};

const initialState = { error: false, message: "" };

export function PostForm({ post, canDelete = false }: PostFormProps) {
  const [state, formAction, pending] = useActionState(
    managePost,
    initialState,
  );
  const operation = post ? "update" : "create";

  return (
    <div className="space-y-3">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="operation" value={operation} />
        {post && <input type="hidden" name="id" value={post.id} />}

        <label className="block text-sm font-medium">
          Title
          <input
            name="title"
            type="text"
            required
            maxLength={160}
            defaultValue={post?.title ?? ""}
            className="mt-1 w-full rounded-lg border p-3"
          />
        </label>

        <label className="block text-sm font-medium">
          Content
          <textarea
            name="content"
            required
            maxLength={10000}
            rows={5}
            defaultValue={post?.content ?? ""}
            className="mt-1 w-full rounded-lg border p-3"
          />
        </label>

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {pending
            ? "Saving..."
            : post
              ? "Save changes"
              : "Create post"}
        </button>
      </form>

      {post && canDelete && (
        <form action={formAction}>
          <input type="hidden" name="operation" value="delete" />
          <input type="hidden" name="id" value={post.id} />
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Deleting..." : "Delete post"}
          </button>
        </form>
      )}

      {state.message && (
        <p
          role={state.error ? "alert" : "status"}
          className={`text-sm ${state.error ? "text-red-700" : "text-green-700"}`}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
