
import { useState } from "react";

const DEFAULT_RESTAURANT_IMAGE =
    "https://res.cloudinary.com/demo/image/upload/default_restaurant.png";

function RestaurantCard({ restaurant }) {
    const [imageFailed, setImageFailed] = useState(false);

    const imageSrc = imageFailed
        ? DEFAULT_RESTAURANT_IMAGE
        : restaurant.image || DEFAULT_RESTAURANT_IMAGE;

    return (
        <div className="restaurant-card">
            <div className="restaurant-image">
                <img
                    src={imageSrc}
                    alt={restaurant.name}
                    onError={() => {
                        if (!imageFailed) {
                            setImageFailed(true);
                        }
                    }}
                />
            </div>

            <div className="restaurant-info">
                <h3>{restaurant.name}</h3>

                <p>
                    {Array.isArray(restaurant.cuisine)
                        ? restaurant.cuisine.join(" • ")
                        : "Restaurant"}
                </p>

                <span>⭐ {restaurant.rating || 0}</span>
            </div>
        </div>
    );
}

export default RestaurantCard;
