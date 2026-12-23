import { useEffect, useState } from "react";
import RestaurantCard from "../components/RestaurantCard";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  
useEffect(() => {
  fetch("http://localhost:4000/api/restaurants")
    .then((response) => response.json())
    .then((data) => {
  setRestaurants(data.restaurants);
    })
    .catch((error) => {
      console.error("Error fetching restaurants:", error);
    });
}, []);

  return (
    <main className="restaurants-page">
      <h1>Restaurants Near You 🍽️</h1>

      <div className="restaurant-list">
        {restaurants.map((restaurant, index) => (
          <RestaurantCard key={index} restaurant={restaurant} />
        ))}
      </div>
    </main>
  );
}



export default Restaurants;