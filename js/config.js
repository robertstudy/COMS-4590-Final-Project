export const USER_POOL_ID = "us-east-1_6JorPEJH8";
export const CLIENT_ID = "2hjg4pshv8cgrka7sgtul9hne5";

/** Where Hosted UI sends the browser back (hash contains tokens). Must be in Allowed callback URLs. */
export const COGNITO_REDIRECT_URI =
  "https://d84l1y8p4kdic.cloudfront.net";

/** Allowed sign-out URL*/
export const COGNITO_LOGOUT_URI =
  "https://d84l1y8p4kdic.cloudfront.net/index.html";

/** https://<prefix>.auth.us-east-1.amazoncognito.com */
export const COGNITO_DOMAIN =
  "https://PREFIX.auth.us-east-1.amazoncognito.com";

/** GET — must match API Gateway route + stage*/
export const API_PROFILE_URL =
  "https://5jhs3o2c97.execute-api.us-east-1.amazonaws.com/default/4590-Demo-Get-Profile";

export function getRedirectUri() {
  const o = typeof window !== "undefined" && window.COGNITO_REDIRECT_URI_OVERRIDE;
  if (typeof o === "string" && o.length > 0) return o;
  return COGNITO_REDIRECT_URI;
}

export function getLogoutUri() {
  const o = typeof window !== "undefined" && window.COGNITO_LOGOUT_URI_OVERRIDE;
  if (typeof o === "string" && o.length > 0) return o;
  return COGNITO_LOGOUT_URI;
}