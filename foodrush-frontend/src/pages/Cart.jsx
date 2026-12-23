
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    // FETCH CART FROM BACKEND
    useEffect(() => {
        let isActive = true;

        const fetchCart = async () => {
            try {
                const response = await fetch(
                    "https://foodrush-ox6i.onrender.com/api/cart/",
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                const data = await response.json();

                console.log("Cart data:", data);

                if (!isActive) {
                    return;
                }

                if (response.ok) {
                    setCart(data.cart);
                } else if (response.status === 404) {
                    setCart(null);
                } else {
                    setMessage(
                        data.message || "Failed to fetch cart"
                    );
                }
            } catch (error) {
                if (!isActive) {
                    return;
                }

                console.error("Fetch cart error:", error);
                setMessage("Something went wrong");
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        void fetchCart();

        return () => {
            isActive = false;
        };
    }, []);

    // INCREASE QUANTITY
    const increaseQuantity = async (foodId, quantity) => {
        await updateQuantity(foodId, quantity + 1);
    };

    // DECREASE QUANTITY
    const decreaseQuantity = async (foodId, quantity) => {
        if (quantity <= 1) {
            return;
        }

        await updateQuantity(foodId, quantity - 1);
    };

    // UPDATE QUANTITY IN DATABASE
    const updateQuantity = async (foodId, quantity) => {
        try {
            const response = await fetch(
                `https://foodrush-ox6i.onrender.com/api/cart/update/${foodId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        quantity: quantity,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setCart(data.cart);
            } else {
                setMessage(
                    data.message || "Failed to update quantity"
                );
            }

        } catch (error) {
            console.error("Update quantity error:", error);
            setMessage("Something went wrong");
        }
    };

    // REMOVE FOOD FROM CART
    const removeFromCart = async (foodId) => {
        try {
            const response = await fetch(
                `https://foodrush-ox6i.onrender.com/api/cart/remove/${foodId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            const data = await response.json();

            if (response.ok) {
                setCart(data.cart);
            } else {
                setMessage(
                    data.message || "Failed to remove food"
                );
            }

        } catch (error) {
            console.error("Remove food error:", error);
            setMessage("Something went wrong");
        }
    };

    // CALCULATE TOTAL
    const total =
        cart?.items?.reduce((sum, item) => {
            return sum + (item.food?.price || 0) * item.quantity;
        }, 0) || 0;

    // GO TO CHECKOUT
    const handleCheckout = () => {
        navigate("/checkout", {
            state: {
                cart: cart,
                total: total,
            },
        });
    };

    // LOADING
    if (loading) {
        return (
            <div>
                <h2>Loading cart...</h2>
            </div>
        );
    }

    // DISPLAY CART
    return (
        <div className="cart-page">

            <h1>My Cart 🛒</h1>

            {message && (
                <p>{message}</p>
            )}

            {!cart ||
                !cart.items ||
                cart.items.length === 0 ? (
                <p>Your cart is empty 🛒</p>
            ) : (
                <>
                    {cart.items.map((item) => {
                        const food = item.food;

                        if (!food) {
                            return null;
                        }

                        return (
                            <div
                                className="cart-item"
                                key={food._id}
                            >

                                <h3>
                                    {food.name}
                                </h3>

                                <p>
                                    Category: {food.category}
                                </p>

                                <p>
                                    Price: ₹{food.price}
                                </p>

                                <div>
                                    <button
                                        onClick={() =>
                                            decreaseQuantity(
                                                food._id,
                                                item.quantity
                                            )
                                        }
                                        disabled={
                                            item.quantity <= 1
                                        }
                                    >
                                        −
                                    </button>

                                    <span
                                        style={{
                                            margin: "0 15px",
                                        }}
                                    >
                                        {item.quantity}
                                    </span>

                                    <button
                                        onClick={() =>
                                            increaseQuantity(
                                                food._id,
                                                item.quantity
                                            )
                                        }
                                    >
                                        +
                                    </button>
                                </div>

                                <p>
                                    Item Total: ₹
                                    {food.price *
                                        item.quantity}
                                </p>

                                <button
                                    onClick={() =>
                                        removeFromCart(
                                            food._id
                                        )
                                    }
                                >
                                    Remove
                                </button>

                                <hr />

                            </div>
                        );
                    })}

                    <h2>
                        Total: ₹{total}
                    </h2>

                    <button onClick={handleCheckout}>
                        Checkout
                    </button>
                </>
            )}

        </div>
    );
}

export default Cart;
