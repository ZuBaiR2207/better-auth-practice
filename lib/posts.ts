import "server-only";

import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth";
import { getSession } from "@/lib/auth-server";
import { database } from "@/lib/database";

export type Post = {
  id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
};

type PostPermission = "create" | "read" | "update" | "delete";
type PermissionFailure = {
  ok: false;
  reason: "unauthenticated" | "forbidden";
};
type PermissionSuccess = { ok: true; userId: string };
type MutationFailure = PermissionFailure | { ok: false; reason: "invalid" | "not-found" };
type MutationResult = { ok: true } | MutationFailure;

function ensurePostsTable() {
  database.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      author_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

async function userHasPostPermission(
  userId: string,
  permission: PostPermission,
) {
  const result = await auth.api.userHasPermission({
    body: {
      userId,
      permissions: {
        post: [permission],
      },
    },
  });

  return result.success;
}

async function authorize(
  permission: PostPermission,
): Promise<PermissionFailure | PermissionSuccess> {
  const session = await getSession();

  if (!session) {
    return { ok: false, reason: "unauthenticated" };
  }

  if (!(await userHasPostPermission(session.user.id, permission))) {
    return { ok: false, reason: "forbidden" };
  }

  return { ok: true, userId: session.user.id };
}

function validatePost(title: string, content: string) {
  const normalizedTitle = title.trim();
  const normalizedContent = content.trim();

  if (
    !normalizedTitle ||
    normalizedTitle.length > 160 ||
    !normalizedContent ||
    normalizedContent.length > 10000
  ) {
    return null;
  }

  return { title: normalizedTitle, content: normalizedContent };
}

export async function getPostsPageData(): Promise<
  | PermissionFailure
  | {
      ok: true;
      posts: Post[];
      canCreate: boolean;
      canUpdate: boolean;
      canDelete: boolean;
    }
> {
  const session = await getSession();

  if (!session) {
    return { ok: false, reason: "unauthenticated" };
  }

  const [canRead, canCreate, canUpdate, canDelete] = await Promise.all([
    userHasPostPermission(session.user.id, "read"),
    userHasPostPermission(session.user.id, "create"),
    userHasPostPermission(session.user.id, "update"),
    userHasPostPermission(session.user.id, "delete"),
  ]);

  if (!canRead) {
    return { ok: false, reason: "forbidden" };
  }

  ensurePostsTable();
  const posts = database
    .prepare(
      `SELECT
        id,
        title,
        content,
        author_id AS authorId,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM posts
      ORDER BY created_at DESC`,
    )
    .all() as Post[];

  return { ok: true, posts, canCreate, canUpdate, canDelete };
}

export async function createPost(input: {
  title: string;
  content: string;
}): Promise<MutationResult> {
  const access = await authorize("create");

  if (!access.ok) {
    return access;
  }

  const post = validatePost(input.title, input.content);

  if (!post) {
    return { ok: false, reason: "invalid" };
  }

  ensurePostsTable();
  const now = new Date().toISOString();
  database
    .prepare(
      `INSERT INTO posts (id, title, content, author_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(randomUUID(), post.title, post.content, access.userId, now, now);

  return { ok: true };
}

export async function updatePost(input: {
  id: string;
  title: string;
  content: string;
}): Promise<MutationResult> {
  const access = await authorize("update");

  if (!access.ok) {
    return access;
  }

  const post = validatePost(input.title, input.content);

  if (!post || !input.id.trim()) {
    return { ok: false, reason: "invalid" };
  }

  ensurePostsTable();
  const result = database
    .prepare(
      `UPDATE posts
       SET title = ?, content = ?, updated_at = ?
       WHERE id = ?`,
    )
    .run(post.title, post.content, new Date().toISOString(), input.id);

  if (result.changes === 0) {
    return { ok: false, reason: "not-found" };
  }

  return { ok: true };
}

export async function deletePost(id: string): Promise<MutationResult> {
  const access = await authorize("delete");

  if (!access.ok) {
    return access;
  }

  if (!id.trim()) {
    return { ok: false, reason: "invalid" };
  }

  ensurePostsTable();
  const result = database.prepare("DELETE FROM posts WHERE id = ?").run(id);

  if (result.changes === 0) {
    return { ok: false, reason: "not-found" };
  }

  return { ok: true };
}
