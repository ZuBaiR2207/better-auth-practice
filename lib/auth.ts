import {betterAuth} from "better-auth";
import { admin as adminPlugin } from "better-auth/plugins";
import { database } from "@/lib/database";

import {
  ac,
  admin,
  moderator,
  user,
} from "@/lib/permissions";


export const auth = betterAuth({
  // Keep your existing configuration...
  session: {
        expiresIn : 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
    },
    database,

// Enable email and password authentication
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
//password reset using url
    sendResetPassword: async ({user, url}) => {
        console.log("Password reset for: ", user.email);
        console.log("Reset URL: ", url);
    }

  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,

    sendVerificationEmail: async ({ user, url }) => {
      console.log("Verification email for:", user.email);
      console.log("Verification URL:", url);
    },
  },

  // Social Provider
  socialProviders: {
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  
plugins: [
  adminPlugin({
    ac,
    roles: {
      admin,
      moderator,
      user,
    },
  }),
],
});