
import { useEffect, useState } from "react";
import FoodCard from "../components/FoodCard";

// ========================================
// REPRESENTATIVE FOOD IMAGES
// ========================================

const FOOD_IMAGES = {
    pizza:
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&auto=format&fit=crop",

    biryani:
        "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700&auto=format&fit=crop",

    burger:
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&auto=format&fit=crop",

    paneer:
        "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=700&auto=format&fit=crop",

    pasta:
        "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700&auto=format&fit=crop",

    noodles:
        "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700&auto=format&fit=crop",

    momo:
        "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700&auto=format&fit=crop",

    dessert:
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700&auto=format&fit=crop",

    default:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop"
};

// Select an image based on the dish name
function getDishImage(dish) {

    // Use an actual dish image if the API provides one
    const actualImage =
        dish.image ||
        dish.dish_photo ||
        dish.image_url;

    if (actualImage && typeof actualImage === "string") {
        return actualImage.startsWith("http")
            ? actualImage
            : `https://indiarestros.com${actualImage.startsWith("/") ? "" : "/"}${actualImage}`;
    }

    const name = (dish.name || "").toLowerCase();

    if (name.includes("pizza")) return FOOD_IMAGES.pizza;
    if (name.includes("biryani")) return FOOD_IMAGES.biryani;
    if (name.includes("burger")) return FOOD_IMAGES.burger;
    if (name.includes("paneer")) return FOOD_IMAGES.paneer;
    if (name.includes("pasta")) return FOOD_IMAGES.pasta;
    if (name.includes("noodles") || name.includes("chowmein")) {
        return FOOD_IMAGES.noodles;
    }
    if (name.includes("momo")) return FOOD_IMAGES.momo;

    if (
        name.includes("cake") ||
        name.includes("ice cream") ||
        name.includes("dessert")
    ) {
        return FOOD_IMAGES.dessert;
    }

    return FOOD_IMAGES.default;
}

// ========================================
// COMPARISON FOOD IMAGE
// ========================================

function DishImage({ dish }) {

    const [imageFailed, setImageFailed] = useState(false);

    const imageUrl = getDishImage(dish);

    return (
        <div className="compare-food-image">

            {imageFailed ? (
                <span>🍽️</span>
            ) : (
                <img
                    src={imageUrl}
                    alt={`Representative photo of ${dish.name}`}
                    loading="lazy"
                    onError={() => setImageFailed(true)}
                />
            )}

        </div>
    );
}

// ========================================
// FOODS COMPONENT
// ========================================

function Foods() {

    // Existing FoodRush foods
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    // Nationwide comparison states
    const [search, setSearch] = useState("");
    const [comparisonResults, setComparisonResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchMessage, setSearchMessage] = useState("");

    // ========================================
    // FETCH FOODRUSH FOOD CATALOGUE
    // ========================================

    useEffect(() => {

        const fetchFoods = async () => {

            try {

                const response = await fetch(
                    "https://foodrush-ox6i.onrender.com/api/foods"
                );

                const data = await response.json();

                console.log("Foods data:", data);

                if (response.ok) {
                    setFoods(data.foods || []);
                } else {
                    setMessage(data.message || "Failed to fetch foods");
                }

            } catch (error) {

                console.error("Error fetching foods:", error);
                setMessage("Something went wrong");

            } finally {
                setLoading(false);
            }
        };

        fetchFoods();

    }, []);

    // ========================================
    // SEARCH FOOD ACROSS INDIA
    // ========================================

    const handleSearch = async (event) => {

        event.preventDefault();

        if (!search.trim()) {

            setSearchMessage("Please enter a food name.");
            setComparisonResults([]);

            return;
        }

        try {

            setSearchLoading(true);
            setSearchMessage("");
            setComparisonResults([]);

            const response = await fetch(
                `https://foodrush-ox6i.onrender.com/api/compare/dishes?q=${encodeURIComponent(
                    search.trim()
                )}&limit=60&offset=0`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Food search failed");
            }

            console.log("Comparison results:", data);

            const dishes = data.results || [];

            setComparisonResults(dishes);

            if (dishes.length === 0) {
                setSearchMessage(
                    "No matching dishes found. Try another food."
                );
            }

        } catch (error) {

            console.error("Comparison search error:", error);

            setSearchMessage(
                error.message || "Something went wrong"
            );

        } finally {

            setSearchLoading(false);
        }
    };

    // ========================================
    // LOADING
    // ========================================

    if (loading) {
        return <h2>Loading foods...</h2>;
    }

    // ========================================
    // DISPLAY FOODS PAGE
    // ========================================

    return (

        <main className="foods-page">

            {/* SEARCH AND COMPARE SECTION */}

            <section className="food-compare-section">

                <h1>Search & Compare Food 🔍</h1>

                <p>
                    Discover dishes and compare restaurant prices
                    from available listings across India.
                </p>

                <form
                    className="food-compare-search"
                    onSubmit={handleSearch}
                >

                    <input
                        type="text"
                        placeholder="Search Biryani, Pizza, Burger..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />

                    <button
                        type="submit"
                        disabled={searchLoading}
                    >
                        {searchLoading ? "Searching..." : "Search"}
                    </button>

                </form>

                {searchMessage && (
                    <p>{searchMessage}</p>
                )}

                {/* COMPARISON RESULTS */}

                <div className="food-list">

                    {comparisonResults.map((dish) => (

                        <div
                            className="food-card"
                            key={dish.id}
                        >

                            <DishImage dish={dish} />

                            <div className="food-info">

                                <h3>{dish.name}</h3>

                                <p>
                                    Restaurant:{" "}
                                    {dish.r_name || "Not available"}
                                </p>

                                <p>
                                    Location:{" "}
                                    {[
                                        dish.locality,
                                        dish.city
                                    ]
                                        .filter(Boolean)
                                        .join(", ") || "Not available"}
                                </p>

                                <p>
                                    {dish.veg
                                        ? "🟢 Vegetarian"
                                        : "🔴 Non-vegetarian"}
                                </p>

                                <div className="food-bottom">

                                    <span>₹{dish.price}</span>

                                </div>

                                <small>
                                    Representative food photo.
                                    Comparison listing — ordering
                                    availability on FoodRush is
                                    not confirmed.
                                </small>

                            </div>

                        </div>

                    ))}

                </div>

            </section>

            {/* EXISTING POPULAR FOOD SECTION */}

            <h1>Popular Food 🍴</h1>

            {message && <p>{message}</p>}

            {!message && foods.length === 0 && (
                <p>No foods available.</p>
            )}

            <div className="food-list">

                {foods.map((food) => (

                    <FoodCard
                        key={food._id}
                        food={food}
                    />

                ))}

            </div>

        </main>
    );
}

export default Foods;
