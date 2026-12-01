import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getPostsPageData } from "@/lib/posts";
import { PostForm } from "./post-form";

export default function PostsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading posts...</p>}>
      <PostsContent />
    </Suspense>
  );
}

async function PostsContent() {
  const result = await getPostsPageData();

  if (!result.ok) {
    redirect(result.reason === "unauthenticated" ? "/login" : "/dashboard");
  }

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-8">
      <header>
        <h1 className="text-3xl font-bold">Posts</h1>
        <p className="mt-2 text-gray-600">
          Read access is available to all signed-in roles. Create, edit, and
          delete controls are permission-based and verified on the server.
        </p>
        <a
          href="/sessions"
          className="mt-3 inline-block text-blue-700 hover:underline"
        >
          Manage active sessions
        </a>
      </header>

      {result.canCreate && (
        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-semibold">Create a post</h2>
          <PostForm />
        </section>
      )}

      <section className="space-y-5">
        <h2 className="text-xl font-semibold">All posts</h2>
        {result.posts.length === 0 ? (
          <p className="text-gray-600">No posts yet.</p>
        ) : (
          result.posts.map((post) => (
            <article
              key={post.id}
              className="space-y-4 rounded-xl bg-white p-6 shadow"
            >
              <div>
                <h3 className="text-xl font-semibold">{post.title}</h3>
                <p className="mt-2 whitespace-pre-wrap">{post.content}</p>
                <p className="mt-3 text-xs text-gray-500">
                  Created {new Date(post.createdAt).toLocaleString()}
                  {post.updatedAt !== post.createdAt &&
                    ` · Updated ${new Date(post.updatedAt).toLocaleString()}`}
                </p>
              </div>

              {result.canUpdate && (
                <PostForm post={post} canDelete={result.canDelete} />
              )}
            </article>
          ))
        )}
      </section>
    </main>
  );
}
