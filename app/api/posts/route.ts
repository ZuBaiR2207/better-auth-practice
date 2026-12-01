import { getSession } from "@/lib/auth-server";
import { canPerformPostAction } from "@/lib/post-permissions";
import { database } from "@/lib/posts-db";
import { randomUUID } from "crypto";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const allowed = await canPerformPostAction(
    session.user.id,
    "read"
  );

  if (!allowed) {
    return Response.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  const posts = database.prepare(`
    SELECT
      id,
      title,
      content,
      author_id AS authorId,
      created_at AS createdAt,
      updated_at AS updatedAt
    FROM posts
    ORDER BY created_at DESC
  `).all();

  return Response.json(posts);
}

export async function POST(request: Request) {
  const session = await getSession();

  if (!session) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const allowed = await canPerformPostAction(
    session.user.id,
    "create"
  );

  if (!allowed) {
    return Response.json(
      { error: "You cannot create posts" },
      { status: 403 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const { title, content } = body;

  if (
    typeof title !== "string" ||
    typeof content !== "string" ||
    !title.trim() ||
    !content.trim() ||
    title.length > 200 ||
    content.length > 10000
  ) {
    return Response.json(
      { error: "Invalid title or content" },
      { status: 400 }
    );
  }

  const id = randomUUID();

  database.prepare(`
    INSERT INTO posts (id, title, content, author_id)
    VALUES (?, ?, ?, ?)
  `).run(
    id,
    title.trim(),
    content.trim(),
    session.user.id
  );

  return Response.json(
    { message: "Post created", id },
    { status: 201 }
  );
}