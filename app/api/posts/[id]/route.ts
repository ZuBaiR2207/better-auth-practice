import { getSession } from "@/lib/auth-server";
import { canPerformPostAction } from "@/lib/post-permissions";
import { database } from "@/lib/posts-db";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  { params }: Context
) {
  const session = await getSession();

  if (!session) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const allowed = await canPerformPostAction(
    session.user.id,
    "update"
  );

  if (!allowed) {
    return Response.json(
      { error: "You cannot edit posts" },
      { status: 403 }
    );
  }

  const { id } = await params;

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

  const result = database.prepare(`
    UPDATE posts
    SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(title.trim(), content.trim(), id);

  if (result.changes === 0) {
    return Response.json(
      { error: "Post not found" },
      { status: 404 }
    );
  }

  return Response.json({ message: "Post updated" });
}

export async function DELETE(
  request: Request,
  { params }: Context
) {
  const session = await getSession();

  if (!session) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const allowed = await canPerformPostAction(
    session.user.id,
    "delete"
  );

  if (!allowed) {
    return Response.json(
      { error: "You cannot delete posts" },
      { status: 403 }
    );
  }

  const { id } = await params;

  const result = database.prepare(`
    DELETE FROM posts WHERE id = ?
  `).run(id);

  if (result.changes === 0) {
    return Response.json(
      { error: "Post not found" },
      { status: 404 }
    );
  }

  return Response.json({ message: "Post deleted" });
}