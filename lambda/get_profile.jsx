import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = "4590_user_table";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

function getClaims(event) {
  const rc = event.requestContext ?? {};
  const jwtClaims = rc.authorizer?.jwt?.claims;
  if (jwtClaims && typeof jwtClaims === "object") return jwtClaims;
  const cognitoClaims = rc.authorizer?.claims;
  if (cognitoClaims && typeof cognitoClaims === "object") return cognitoClaims;
  return null;
}

function getSub(claims) {
  if (!claims) return null;
  const sub = claims.sub;
  return typeof sub === "string" && sub.length > 0 ? sub : null;
}

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization,Content-Type",
};

export const handler = async (event) => {
  if (
    event.httpMethod === "OPTIONS" ||
    event.requestContext?.http?.method === "OPTIONS"
  ) {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  const claims = getClaims(event);
  const sub = getSub(claims);

  if (!sub) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Unauthorized — missing or invalid Cognito identity",
      }),
    };
  }

  try {
    const { Item } = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { sub },
      }),
    );

    if (!Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({
          message: "User not found in database",
          sub,
        }),
      };
    }

    const email =
      Item.email ??
      (typeof claims.email === "string" ? claims.email : "") ??
      "";

    let username = Item.username;
    if (username == null || username === "") {
      username =
        typeof claims["cognito:username"] === "string"
          ? claims["cognito:username"]
          : "";
    }

    const signupDate = Item.signupDate ?? null;

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        email,
        username,
        signupDate,
      }),
    };
  } catch (error) {
    console.error("get-user-profile error:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Failed to load user",
        error: error instanceof Error ? error.message : String(error),
      }),
    };
  }
};
