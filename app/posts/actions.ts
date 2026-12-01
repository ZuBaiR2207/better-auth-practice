"use server";

import { revalidatePath } from "next/cache";
import {
  createPost,
  deletePost,
  updatePost,
} from "@/lib/posts";

type PostActionState = {
  error: boolean;
  message: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function failureMessage(reason: string) {
  switch (reason) {
    case "unauthenticated":
      return "Sign in before managing posts.";
    case "forbidden":
      return "You do not have permission to perform this action.";
    case "invalid":
      return "Enter a title (up to 160 characters) and content (up to 10,000 characters).";
    case "not-found":
      return "That post no longer exists.";
    default:
      return "The post could not be saved.";
  }
}

export async function managePost(
  _previousState: PostActionState,
  formData: FormData,
): Promise<PostActionState> {
  const operation = formString(formData, "operation");
  let result;

  if (operation === "create") {
    result = await createPost({
      title: formString(formData, "title"),
      content: formString(formData, "content"),
    });
  } else if (operation === "update") {
    result = await updatePost({
      id: formString(formData, "id"),
      title: formString(formData, "title"),
      content: formString(formData, "content"),
    });
  } else if (operation === "delete") {
    result = await deletePost(formString(formData, "id"));
  } else {
    return { error: true, message: "Invalid post operation." };
  }

  if (!result.ok) {
    return { error: true, message: failureMessage(result.reason) };
  }

  revalidatePath("/posts");
  return { error: false, message: "Post saved." };
}
