
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <main className="home">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <p className="hero-small">WELCOME TO FOODRUSH</p>

          <h1>
            Delicious Food,
            <br />
            Delivered Fast 🚀
          </h1>

          <p className="hero-text">
            Discover your favorite food from the best restaurants around you.
          </p>

          <button onClick={() => navigate("/foods")}>
            Explore Food 🍕
          </button>
        </div>

        <div className="hero-image">
          <div className="food-circle">🍕</div>
        </div>
      </section>

      {/* Food Price Comparison Section */}
      <section className="home-compare">
        <div className="compare-content">
          <p className="compare-small">SMART FOOD SHOPPING</p>

          <h2>
            Compare Food Prices,
            <br />
            Choose the Best Deal! 💰
          </h2>

          <p>
            Search your favourite dishes, discover restaurants
            and compare listed menu prices in one place.
          </p>

          <button onClick={() => navigate("/compare")}>
            Compare Food Prices →
          </button>

          <div className="compare-platforms">
            <span>🍔 Swiggy</span>
            <span>🍕 Zomato</span>
            <span>🥗 Magicpin</span>
          </div>

          <small>
            Platform selection is available in the comparison page.
            Live platform prices are not connected yet.
          </small>
        </div>

        <div className="compare-illustration">
          <div className="compare-food-icon">🍱</div>
          <div className="price-tag">₹ Best Price</div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories">
        <h2>Explore Categories</h2>

        <div className="category-list">
          <div className="category-card">
            <span>🍕</span>
            <p>Pizza</p>
          </div>

          <div className="category-card">
            <span>🍔</span>
            <p>Burger</p>
          </div>

          <div className="category-card">
            <span>🍛</span>
            <p>Indian</p>
          </div>

          <div className="category-card">
            <span>🍜</span>
            <p>Chinese</p>
          </div>

          <div className="category-card">
            <span>🍰</span>
            <p>Dessert</p>
          </div>

          <div className="category-card">
            <span>🥤</span>
            <p>Drinks</p>
          </div>
        </div>
      </section>

    </main>
  );
}

export default Home;
