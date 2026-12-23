
const crypto = require("node:crypto");

const SWIGGY_BASE_URL = "https://mcp.swiggy.com";

const REDIRECT_URI =
  "http://localhost:4000/api/swiggy/auth/callback";


// ==========================================
// Generate PKCE
// ==========================================

function generatePKCE() {

  const codeVerifier =
    crypto.randomBytes(32).toString("base64url");

  const codeChallenge =
    crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

  return {
    codeVerifier,
    codeChallenge
  };
}


// ==========================================
// Generate OAuth State
// ==========================================

function generateState() {

  return crypto
    .randomBytes(16)
    .toString("hex");

}


// ==========================================
// Register FoodRush with Swiggy MCP
// ==========================================

async function registerSwiggyClient() {

  const response = await fetch(
    `${SWIGGY_BASE_URL}/auth/register`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        client_name: "FoodRush",
        redirect_uris: [
          REDIRECT_URI
        ]
      })
    }
  );


  if (!response.ok) {

    const errorText =
      await response.text();

    throw new Error(
      `Swiggy client registration failed: ${errorText}`
    );

  }


  const data =
    await response.json();


  return data;

}


// ==========================================
// Create Swiggy Authorization URL
// ==========================================

function createAuthorizationUrl(
  clientId,
  codeChallenge,
  state
) {

  const params =
    new URLSearchParams({

      response_type: "code",

      client_id: clientId,

      redirect_uri: REDIRECT_URI,

      code_challenge: codeChallenge,

      code_challenge_method: "S256",

      state,

      scope: "mcp:tools"

    });


  return (
    `${SWIGGY_BASE_URL}/auth/authorize?` +
    params.toString()
  );

}


// ==========================================
// Exchange Authorization Code
// ==========================================

async function exchangeCodeForToken(
  code,
  codeVerifier
) {

  const response =
    await fetch(
      `${SWIGGY_BASE_URL}/auth/token`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({

          grant_type:
            "authorization_code",

          code,

          code_verifier:
            codeVerifier,

          redirect_uri:
            REDIRECT_URI

        })
      }
    );


  if (!response.ok) {

    const errorText =
      await response.text();

    throw new Error(
      `Swiggy token exchange failed: ${errorText}`
    );

  }


  return await response.json();

}


module.exports = {
  generatePKCE,
  generateState,
  registerSwiggyClient,
  createAuthorizationUrl,
  exchangeCodeForToken,
  REDIRECT_URI
};

