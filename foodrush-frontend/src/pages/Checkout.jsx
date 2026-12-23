
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function Checkout() {
    const location = useLocation();
    const navigate = useNavigate();

    // Get cart object from Cart page
    const { cart = null } = location.state || {};

    const [address, setAddress] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");

    // Get cart items
    const cartItems = cart?.items || [];

    // Calculate total
    const total = cartItems.reduce((sum, item) => {
        const price = item.food?.price || 0;

        return sum + price * item.quantity;
    }, 0);

    // ========================================
    // PLACE ORDER
    // ========================================

    async function handlePlaceOrder() {
        // Check address
        if (!address.trim()) {
            alert("Please enter delivery address");
            return;
        }

        try {
            const response = await fetch(
                "https://foodrush-ox6i.onrender.com/api/orders/checkout",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    credentials: "include",

                    body: JSON.stringify({
                        deliveryAddress: address,
                        paymentMethod: paymentMethod,
                    }),
                }
            );

            const data = await response.json();

            console.log("Order response:", data);

            if (response.ok) {
                alert("Order placed successfully!");

                console.log("Order:", data.order);

                navigate("/orders");
            } else {
                alert(
                    data.message || "Order placement failed"
                );
            }

        } catch (error) {
            console.error("Checkout error:", error);

            alert(
                "Something went wrong. Please try again."
            );
        }
    }

    // ========================================
    // UI
    // ========================================

    return (
        <div className="checkout-page">

            <h1>Checkout</h1>

            <h2>Order Summary</h2>

            {cartItems.length === 0 ? (
                <p>Your cart is empty</p>
            ) : (
                cartItems.map((item) => {
                    const food = item.food;

                    if (!food) {
                        return null;
                    }

                    return (
                        <div key={food._id}>

                            <p>
                                {food.name} ×{" "}
                                {item.quantity}
                            </p>

                            <p>
                                ₹
                                {food.price *
                                    item.quantity}
                            </p>

                        </div>
                    );
                })
            )}

            <h3>Total: ₹{total}</h3>

            <hr />

            <h2>Delivery Address</h2>

            <textarea
                placeholder="Enter your delivery address"
                value={address}
                onChange={(e) =>
                    setAddress(e.target.value)
                }
                rows="4"
            />

            <h2>Payment Method</h2>

            <select
                value={paymentMethod}
                onChange={(e) =>
                    setPaymentMethod(e.target.value)
                }
            >
                <option value="COD">
                    Cash on Delivery
                </option>

                <option value="UPI">
                    UPI
                </option>

                <option value="Card">
                    Card
                </option>
            </select>

            <br />
            <br />

            <button
                onClick={handlePlaceOrder}
                disabled={cartItems.length === 0}
            >
                Place Order
            </button>

        </div>
    );
}

export default Checkout;