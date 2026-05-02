import {
  CLIENT_ID,
  COGNITO_DOMAIN,
  getRedirectUri,
  getLogoutUri,
  API_PROFILE_URL,
} from "./config.js";

const ID_KEY = "cognito_hosted_id_token";
const ACCESS_KEY = "cognito_hosted_access_token";

function domainBase() {
  const d =
    (typeof window !== "undefined" && window.COGNITO_DOMAIN_OVERRIDE) ||
    COGNITO_DOMAIN;
  return String(d).replace(/\/$/, "");
}

/** Build https://<domain>/login?... (enable on app client) */
export function buildHostedLoginUrl() {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "token",
    scope: "email openid",
    redirect_uri: getRedirectUri(),
  });
  return `${domainBase()}/login?${params.toString()}`;
}

export function buildHostedSignupUrl() {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "token",
    scope: "email openid",
    redirect_uri: getRedirectUri(),
  });
  return `${domainBase()}/signup?${params.toString()}`;
}

/** Parse #id_token=...&access_token=... from implicit redirect */
export function parseTokensFromHash() {
  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  if (!hash) return null;
  return new URLSearchParams(hash);
}

export function consumeTokensFromHash() {
  const params = parseTokensFromHash();
  if (!params) return false;
  const idToken = params.get("id_token");
  const accessToken = params.get("access_token");
  if (!idToken && !accessToken) return false;
  if (idToken) sessionStorage.setItem(ID_KEY, idToken);
  if (accessToken) sessionStorage.setItem(ACCESS_KEY, accessToken);
  const url = new URL(window.location.href);
  url.hash = "";
  window.history.replaceState({}, "", url.toString());
  return true;
}

export function getIdToken() {
  return sessionStorage.getItem(ID_KEY);
}

export function getAccessToken() {
  return sessionStorage.getItem(ACCESS_KEY);
}

export function clearHostedTokens() {
  sessionStorage.removeItem(ID_KEY);
  sessionStorage.removeItem(ACCESS_KEY);
}

export function isHostedSignedIn() {
  return Boolean(getIdToken() || getAccessToken());
}

/**
 * GET /profile via API Gateway.
 * Use access token if present (authorizers often expect it); else ID token.
 */
export async function fetchProfileFromApi(token) {
  const t = token ?? getAccessToken() ?? getIdToken();
  if (!t) throw new Error("No token");
  const res = await fetch(API_PROFILE_URL, {
    method: "GET",
    headers: { Authorization: `Bearer ${t}` },
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const msg = data.message || data.error || res.statusText;
    throw new Error(`${res.status}: ${msg}`);
  }
  return data;
}

/** Clear app tokens and end Cognito Hosted UI session */
export function hostedLogoutRedirect() {
  clearHostedTokens();
  const base = domainBase();
  if (base.includes("YOUR_PREFIX")) {
    window.location.href = new URL("index.html", window.location.href).href;
    return;
  }
  const clientId = CLIENT_ID;
  const logoutUri = encodeURIComponent(getLogoutUri());
  window.location.href = `${base}/logout?client_id=${clientId}&logout_uri=${logoutUri}`;
}