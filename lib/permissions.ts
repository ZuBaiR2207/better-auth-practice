import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
} from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  post: ["create", "read", "update", "delete"],
} as const;

export const ac = createAccessControl(statement);

// Can only read posts
export const user = ac.newRole({
  post: ["read"],
});

// Can create, read and update posts
export const moderator = ac.newRole({
  post: ["create", "read", "update"],
});

// Has admin permissions and full post access
export const admin = ac.newRole({
  ...adminAc.statements,
  post: ["create", "read", "update", "delete"],
});