import { useEffect, useState } from "react";

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    // Fetch orders from backend
    const fetchOrders = async () => {
        try {
            const response = await fetch(
                "https://foodrush-ox6i.onrender.com/api/orders/myOrder",
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            const data = await response.json();

            console.log("Orders data:", data);

            if (response.ok) {
                setOrders(data.orders || []);
            } else {
                setMessage(data.message || "Failed to fetch orders");
            }
        } catch (error) {
            console.error("Fetch orders error:", error);
            setMessage("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // Run the fetch when the page loads
    useEffect(() => {
        let isMounted = true;

        const loadOrders = async () => {
            try {
                await fetchOrders();
                if (!isMounted) return;
            } catch (error) {
                console.error("Fetch orders error:", error);
                if (isMounted) {
                    setMessage("Something went wrong");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadOrders();

        return () => {
            isMounted = false;
        };
    }, []);

    // Loading
    if (loading) {
        return (
            <div>
                <h2>Loading orders...</h2>
            </div>
        );
    }

    return (
        <div className="orders-page">

            <h1>My Orders</h1>

            {/* Error/message */}
            {message && (
                <p>{message}</p>
            )}

            {/* No orders */}
            {!message && orders.length === 0 && (
                <p>
                    You have not placed any orders yet.
                </p>
            )}

            {/* Orders */}
            {orders.map((order) => (
                <div
                    className="order-card"
                    key={order._id}
                >

                    <h3>
                        Order ID: {order._id}
                    </h3>

                    <p>
                        <strong>Status:</strong>{" "}
                        {order.orderStatus}
                    </p>

                    <p>
                        <strong>Total:</strong>{" "}
                        ₹{order.totalAmount}
                    </p>

                    <p>
                        <strong>Payment:</strong>{" "}
                        {order.paymentMethod}
                    </p>

                    <p>
                        <strong>Delivery Address:</strong>{" "}
                        {order.deliveryAddress}
                    </p>

                    <h4>Items</h4>

                    {order.items?.map((item, index) => (
                        <div key={index}>

                            <p>
                                <strong>Food:</strong>{" "}
                                {item.food?.name || "Food"}
                            </p>

                            <p>
                                <strong>Quantity:</strong>{" "}
                                {item.quantity}
                            </p>

                            <p>
                                <strong>Price:</strong>{" "}
                                ₹{item.price}
                            </p>

                        </div>
                    ))}

                    <hr />

                </div>
            ))}
        </div>
    );
}

export default Orders;