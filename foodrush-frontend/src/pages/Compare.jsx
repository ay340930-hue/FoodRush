
import { useState } from "react";
import "./Compare.css";

// ========================================
// FOOD IMAGE COLLECTION
// ========================================

const FOOD_IMAGES = {
  periPeriVegetable:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&auto=format&fit=crop",

  periPeriPaneer:
    "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700&auto=format&fit=crop",

  peppyPaneer:
    "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700&auto=format&fit=crop",

  pizza:
    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700&auto=format&fit=crop",

  biryani:
    "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700&auto=format&fit=crop",

  burger:
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&auto=format&fit=crop",

  friedRice:
    "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700&auto=format&fit=crop",

  paneer:
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=700&auto=format&fit=crop",

  default:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop",
};

// ========================================
// GET IMAGE BASED ON FOOD NAME
// ========================================

function getDishImage(item) {
  const actualImage =
    item.image ||
    item.dish_photo ||
    item.image_url;

  if (actualImage && typeof actualImage === "string") {
    return actualImage.startsWith("http")
      ? actualImage
      : `https://indiarestros.com${actualImage.startsWith("/") ? "" : "/"}${actualImage}`;
  }

  const name = (item.name || "").toLowerCase();

  if (name.includes("peri peri vegetable")) {
    return FOOD_IMAGES.periPeriVegetable;
  }

  if (name.includes("peri peri paneer")) {
    return FOOD_IMAGES.periPeriPaneer;
  }

  if (name.includes("peppy paneer")) {
    return FOOD_IMAGES.peppyPaneer;
  }

  if (name.includes("fried rice")) {
    return FOOD_IMAGES.friedRice;
  }

  if (name.includes("biryani")) {
    return FOOD_IMAGES.biryani;
  }

  if (name.includes("burger")) {
    return FOOD_IMAGES.burger;
  }

  if (name.includes("pizza")) {
    return FOOD_IMAGES.pizza;
  }

  if (name.includes("paneer")) {
    return FOOD_IMAGES.paneer;
  }

  return FOOD_IMAGES.default;
}

// ========================================
// FOOD IMAGE COMPONENT
// ========================================

function DishImage({ item }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="comparison-image">
      {imageFailed ? (
        <span>🍽️</span>
      ) : (
        <img
          src={getDishImage(item)}
          alt={`Representative photo of ${item.name}`}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      )}
    </div>
  );
}

// ========================================
// MAIN COMPARE COMPONENT
// ========================================

function Compare() {
  const [search, setSearch] = useState("");

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedDishes, setSelectedDishes] = useState([]);

  const [selectedPlatforms, setSelectedPlatforms] = useState([
    "Swiggy",
    "Zomato",
    "Magicpin",
  ]);

  const platforms = ["Swiggy", "Zomato", "Magicpin"];

  // ========================================
  // PLATFORM SELECTION
  // ========================================

  const togglePlatform = (platform) => {
    setSelectedPlatforms((previous) =>
      previous.includes(platform)
        ? previous.filter((item) => item !== platform)
        : [...previous, platform]
    );
  };

  // ========================================
  // ADD / REMOVE DISH FROM COMPARISON
  // ========================================

  const toggleCompare = (dish) => {
    setSelectedDishes((previous) => {
      const alreadySelected = previous.some(
        (item) => item.id === dish.id
      );

      if (alreadySelected) {
        return previous.filter(
          (item) => item.id !== dish.id
        );
      }

      if (previous.length >= 4) {
        alert("You can compare a maximum of 4 dishes.");
        return previous;
      }

      return [...previous, dish];
    });
  };

  // Remove one dish
  const removeFromCompare = (dishId) => {
    setSelectedDishes((previous) =>
      previous.filter((item) => item.id !== dishId)
    );
  };

  // Clear comparison list
  const clearComparison = () => {
    setSelectedDishes([]);
  };

  // ========================================
  // FETCH DISHES FROM FOODRUSH BACKEND
  // ========================================

  const handleSearch = async () => {
    if (!search.trim()) {
      setError("Please enter a food name.");
      setDishes([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setDishes([]);

      const url = `https://foodrush-ox6i.onrender.com/api/compare/dishes?q=${encodeURIComponent(
        search.trim()
      )}&city=ghaziabad`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Unable to fetch food data.");
      }

      const data = await response.json();

      setDishes(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // ENTER KEY SEARCH
  // ========================================

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="compare-page">

      {/* HEADER AND SEARCH */}

      <div className="compare-header">
        <h1>Compare Food Prices 🍔</h1>

        <p>
          Find your favourite food at the best price.
        </p>

        <div className="compare-search">
          <input
            type="text"
            placeholder="Search food... e.g. Biryani, Pizza"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button onClick={handleSearch} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* PLATFORM SELECTION */}

      <section className="platform-section">
        <h2>Select Platforms</h2>

        <div className="platform-options">
          {platforms.map((platform) => (
            <label key={platform}>
              <input
                type="checkbox"
                checked={selectedPlatforms.includes(platform)}
                onChange={() => togglePlatform(platform)}
              />
              {platform}
            </label>
          ))}
        </div>

        <small>
          Platform selection is currently a UI preference.
          Live platform prices are not connected yet.
        </small>
      </section>

      {/* SEARCH RESULTS */}

      <section className="results-section">
        <h2>
          Search Results
          {search && ` for "${search}"`}
        </h2>

        <p className="demo-note">
          Menu data provided by IndiaRestros. Prices may change;
          please confirm with the restaurant.
        </p>

        {loading && <p>Searching for dishes...</p>}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && dishes.length === 0 && (
          <p>Search for a dish to see available results.</p>
        )}

        {!loading && dishes.length > 0 && (
          <div className="comparison-grid">

            {dishes.map((item) => {
              const isSelected = selectedDishes.some(
                (dish) => dish.id === item.id
              );

              return (
                <div className="comparison-card" key={item.id}>

                  <DishImage item={item} />

                  <div className="comparison-card-content">

                    <h3>{item.name}</h3>

                    <p className="restaurant-name">
                      {item.r_name || "Restaurant not available"}
                    </p>

                    <h2>₹{item.price}</h2>

                    <p>
                      {item.veg
                        ? "🟢 Vegetarian"
                        : "🔴 Non-vegetarian"}
                    </p>

                    <p>
                      {[item.locality, item.city]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    {item.desc && <p>{item.desc}</p>}

                    {item.restaurant_url && (
                      <a
                        href={item.restaurant_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Restaurant
                      </a>
                    )}

                    {/* ADD TO COMPARE BUTTON */}

                    <button
                      className="add-compare-btn"
                      onClick={() => toggleCompare(item)}
                    >
                      {isSelected
                        ? "✓ Added to Compare"
                        : "+ Add to Compare"}
                    </button>

                    <small className="comparison-disclaimer">
                      Representative food photo. Menu prices may change.
                    </small>

                  </div>
                </div>
              );
            })}

          </div>
        )}
      </section>

      {/* ========================================
          COMPARISON SECTION
      ======================================== */}

      <section className="selected-comparison-section">

        <div className="comparison-title">
          <div>
            <h2>Compare Your Selected Food 🍽️</h2>

            <p>
              {selectedDishes.length} of 4 dishes selected
            </p>
          </div>

          {selectedDishes.length > 0 && (
            <button
              className="clear-compare-btn"
              onClick={clearComparison}
            >
              Clear All
            </button>
          )}
        </div>

        {selectedDishes.length === 0 ? (
          <p className="empty-comparison">
            No dishes selected yet. Click "Add to Compare"
            on a food card to compare prices.
          </p>
        ) : (
          <div className="comparison-table-wrapper">

            <table className="comparison-table">

              <thead>
                <tr>
                  <th>Details</th>

                  {selectedDishes.map((dish) => (
                    <th key={dish.id}>
                      {dish.name}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>

                <tr>
                  <td>Restaurant</td>

                  {selectedDishes.map((dish) => (
                    <td key={dish.id}>
                      {dish.r_name || "Not available"}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Price</td>

                  {selectedDishes.map((dish) => (
                    <td key={dish.id} className="compare-price">
                      ₹{dish.price}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Food Type</td>

                  {selectedDishes.map((dish) => (
                    <td key={dish.id}>
                      {dish.veg ? "Vegetarian" : "Non-vegetarian"}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Location</td>

                  {selectedDishes.map((dish) => (
                    <td key={dish.id}>
                      {[dish.locality, dish.city]
                        .filter(Boolean)
                        .join(", ") || "Not available"}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Action</td>

                  {selectedDishes.map((dish) => (
                    <td key={dish.id}>
                      <button
                        className="remove-compare-btn"
                        onClick={() => removeFromCompare(dish.id)}
                      >
                        Remove
                      </button>
                    </td>
                  ))}
                </tr>

              </tbody>
            </table>

          </div>
        )}

      </section>

    </div>
  );
}

export default Compare;
