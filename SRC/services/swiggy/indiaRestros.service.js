
const BASE_URL = "https://indiarestros.com/api/v1";

async function getDishes({
    q,
    city,
    locality,
    limit = 60,
    offset = 0,
}) {
    const params = new URLSearchParams();

    params.append("q", q);
    params.append("limit", String(limit));
    params.append("offset", String(offset));

    // City and locality are optional filters
    if (city) params.append("city", city);
    if (locality) params.append("locality", locality);

    const url = `${BASE_URL}/dishes?${params.toString()}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(
            `IndiaRestros API error: ${response.status}`
        );
    }

    return await response.json();
}

module.exports = { getDishes };
