import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

const authConfig = convexAuth({
  providers: [Password()],
});

export const { auth, signIn, signOut, store, isAuthenticated } = authConfig;

// Default export for Convex Auth config
export default authConfig;
