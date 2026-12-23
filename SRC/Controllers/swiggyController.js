const {
  searchSwiggy,
  getSwiggyMenu
} = require("../services/swiggy/swiggyClient.js");


async function searchRestaurants(req, res) {

  try {

    const {
      addressId,
      query
    } = req.body;

    const accessToken =
      req.headers.authorization?.replace("Bearer ", "");

    if (!accessToken) {

      return res.status(401).json({
        success: false,
        message: "Swiggy access token required"
      });

    }

    if (!addressId || !query) {

      return res.status(400).json({
        success: false,
        message: "addressId and query are required"
      });

    }

    const result = await searchSwiggy(
      accessToken,
      addressId,
      query
    );

    return res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {

    console.error(
      "Swiggy search error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to search Swiggy",
      error: error.message
    });

  }
}


async function restaurantMenu(req, res) {

  try {

    const {
      addressId,
      restaurantId
    } = req.body;

    const accessToken =
      req.headers.authorization?.replace("Bearer ", "");

    if (!accessToken) {

      return res.status(401).json({
        success: false,
        message: "Swiggy access token required"
      });

    }

    if (!addressId || !restaurantId) {

      return res.status(400).json({
        success: false,
        message: "addressId and restaurantId are required"
      });

    }

    const result = await getSwiggyMenu(
      accessToken,
      addressId,
      restaurantId
    );

    return res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {

    console.error(
      "Swiggy menu error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to get Swiggy menu",
      error: error.message
    });

  }
}


module.exports = {
  searchRestaurants,
  restaurantMenu
};