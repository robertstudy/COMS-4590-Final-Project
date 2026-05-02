import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
} from "amazon-cognito-identity-js";
import { USER_POOL_ID, CLIENT_ID } from "./config.js";

const poolData = { UserPoolId: USER_POOL_ID, ClientId: CLIENT_ID };
export const userPool = new CognitoUserPool(poolData);

export function signIn(username, password) {
  return new Promise((resolve, reject) => {
    const details = new AuthenticationDetails({
      Username: username,
      Password: password,
    });
    const user = new CognitoUser({ Username: username, Pool: userPool });
    user.authenticateUser(details, {
      onSuccess: (session) => resolve({ session, cognitoUser: user }),
      onFailure: reject,
      newPasswordRequired: () =>
        reject(
          new Error(
            "Cognito requires a new password (complete NEW_PASSWORD_REQUIRED in the app or reset the user).",
          ),
        ),
    });
  });
}

/**
 * @param {string} username 
 * @param {string} password
 * @param {{ email: string }} profile
 */
export function signUp(username, password, profile) {
  const attrs = [
    new CognitoUserAttribute({ Name: "email", Value: profile.email }),
  ];
  return new Promise((resolve, reject) => {
    userPool.signUp(username, password, attrs, [], (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
}

export function confirmSignUp(username, code) {
  return new Promise((resolve, reject) => {
    const user = new CognitoUser({ Username: username, Pool: userPool });
    user.confirmRegistration(code, true, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
}

export function getSession() {
  return new Promise((resolve) => {
    const cognitoUser = userPool.getCurrentUser();
    if (!cognitoUser) {
      resolve(null);
      return;
    }
    cognitoUser.getSession((err, session) => {
      if (err || !session?.isValid()) {
        resolve(null);
        return;
      }
      resolve({ session, cognitoUser });
    });
  });
}

/** ID token claims for profile UI */
export async function getProfileClaims() {
  const data = await getSession();
  if (!data) return null;
  try {
    return data.session.getIdToken().decodePayload();
  } catch {
    return null;
  }
}

export function signOut() {
  const u = userPool.getCurrentUser();
  if (u) u.signOut();
}
