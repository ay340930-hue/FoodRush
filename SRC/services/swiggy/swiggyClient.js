
const {
  Client,
  StreamableHTTPClientTransport
} = require("@modelcontextprotocol/client");

const SWIGGY_URL =
  process.env.SWIGGY_MCP_URL || "https://mcp.swiggy.com/food";

async function createSwiggyClient(accessToken) {

  if (!accessToken) {
    throw new Error("Swiggy access token is required");
  }

  const client = new Client({
    name: "FoodRush",
    version: "1.0.0"
  });

  const transport = new StreamableHTTPClientTransport(
    new URL(SWIGGY_URL),
    {
      authProvider: {
        token: async () => accessToken
      }
    }
  );

  await client.connect(transport);

  return {
    client,
    transport
  };
}

async function getSwiggyMenu(
  accessToken,
  addressId,
  restaurantId
) {

  const { client } = await createSwiggyClient(accessToken);

  try {

    const result = await client.callTool({

      name: "get_restaurant_menu",

      arguments: {
        addressId,
        restaurantId
      }

    });

    return result;

  } finally {

    await client.close();

  }
}

module.exports = {
  createSwiggyClient,
  getSwiggyMenu
};

