import "server-only";

import { auth } from "@/lib/auth";

type PostAction = "create" | "read" | "update" | "delete";

export async function canPerformPostAction(
  userId: string,
  action: PostAction
) {
  const result = await auth.api.userHasPermission({
    body: {
      userId,
      permissions: {
        post: [action],
      },
    },
  });

  return result.success === true;
}