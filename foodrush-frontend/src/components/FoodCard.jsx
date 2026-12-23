
import { useState } from "react";

const DEFAULT_FOOD_IMAGE =
    "https://res.cloudinary.com/dxj0d1v3g/image/upload/v1690911875/food-default-image_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1.png";

function FoodCard({ food }) {
    const [message, setMessage] = useState("");
    const [imageFailed, setImageFailed] = useState(false);

    const imageSrc = imageFailed
        ? DEFAULT_FOOD_IMAGE
        : food.image || DEFAULT_FOOD_IMAGE;

    const handleAddToCart = async () => {
        try {
            const response = await fetch(
                "https://foodrush-ox6i.onrender.com/api/cart/add",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        foodId: food._id,
                        quantity: 1,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Added to cart ✅");
            } else {
                setMessage(data.message || "Failed to add");
            }
        } catch (error) {
            console.error("Add to cart error:", error);
            setMessage("Something went wrong");
        }
    };

    return (
        <div className="food-card">
            <div className="food-image">
                <img
                    src={imageSrc}
                    alt={food.name}
                    onError={() => {
                        if (!imageFailed) {
                            setImageFailed(true);
                        }
                    }}
                />
            </div>

            <div className="food-info">
                <h3>{food.name}</h3>

                <p>Category: {food.category}</p>

                <p>Price: ₹{food.price}</p>

                <button onClick={handleAddToCart}>
                    Add to Cart
                </button>

                {message && <p>{message}</p>}
            </div>
        </div>
    );
}

export default FoodCard;
