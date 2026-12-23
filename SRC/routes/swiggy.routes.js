
const express = require("express");

const {
  generatePKCE,
  generateState,
  registerSwiggyClient,
  createAuthorizationUrl,
  exchangeCodeForToken
} = require("../services/swiggy/swiggyAuth");

const {
  searchRestaurants,
  restaurantMenu
} = require("../Controllers/swiggyController");

const router = express.Router();


// ==========================================
// Start Swiggy OAuth
// ==========================================

router.get("/auth", async (req, res) => {

  try {

    // Generate PKCE
    const {
      codeVerifier,
      codeChallenge
    } = generatePKCE();


    // Generate CSRF state
    const state =
      generateState();


    // Register FoodRush dynamically
    const client =
      await registerSwiggyClient();


    // Save OAuth information temporarily
    req.session = {
      codeVerifier,
      state,
      clientId: client.client_id
    };


    // Create authorization URL
    const authorizationUrl =
      createAuthorizationUrl(
        client.client_id,
        codeChallenge,
        state
      );


    // Send user to Swiggy
    res.redirect(authorizationUrl);

  } catch (error) {

    console.error(
      "Swiggy OAuth start error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Unable to start Swiggy authentication",
      error: error.message
    });

  }

});


// ==========================================
// OAuth Callback
// ==========================================

router.get(
  "/auth/callback",
  async (req, res) => {

    try {

      const {
        code,
        state
      } = req.query;


      if (!code) {

        return res.status(400).json({
          success: false,
          message:
            "Authorization code missing"
        });

      }


      if (!state) {

        return res.status(400).json({
          success: false,
          message:
            "OAuth state missing"
        });

      }


      // Check OAuth state
      if (
        !req.session ||
        state !== req.session.state
      ) {

        return res.status(400).json({
          success: false,
          message:
            "Invalid OAuth state"
        });

      }


      // Exchange code for access token
      const token =
        await exchangeCodeForToken(
          code,
          req.session.codeVerifier
        );


      /*
        DEVELOPMENT ONLY

        We are temporarily storing the
        token in memory.

        Later we'll store it securely
        per FoodRush user.
      */

      req.app.locals.swiggyAccessToken =
        token.access_token;


      return res.json({

        success: true,

        message:
          "Swiggy authentication successful",

        expiresIn:
          token.expires_in

      });

    } catch (error) {

      console.error(
        "Swiggy callback error:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Swiggy authentication failed",

        error:
          error.message

      });

    }

  }
);


// ==========================================
// Swiggy Search
// ==========================================

router.post(
  "/search",
  searchRestaurants
);


// ==========================================
// Swiggy Menu
// ==========================================

router.post(
  "/menu",
  restaurantMenu
);


module.exports = router;

