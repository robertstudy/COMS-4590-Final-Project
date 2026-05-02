import { signOut as srpSignOut } from "./auth.js";
import {
  clearHostedTokens,
  hostedLogoutRedirect,
} from "./hosted-ui-auth.js";

export { getSession, getProfileClaims, signIn, signUp, confirmSignUp } from "./auth.js";

export function signOutRedirect() {
  clearHostedTokens();
  try {
    srpSignOut();
  } catch {
    /* ignore */
  }
  hostedLogoutRedirect();
}