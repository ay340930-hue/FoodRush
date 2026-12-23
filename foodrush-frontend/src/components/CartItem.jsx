function CartItem({
  item,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart
}) {

  return (
    <div className="cart-item">

      <h2>{item.name}</h2>

      <p>Price: ₹{item.price}</p>

      <button
        onClick={() => decreaseQuantity(item.name)}
        disabled={item.quantity <= 1}
      >
        −
      </button>

      <span> {item.quantity} </span>

      <button onClick={() => increaseQuantity(item.name)}>
        +
      </button>

      <br />

      <button onClick={() => removeFromCart(item.name)}>
        Remove
      </button>

    </div>
  );
}

export default CartItem;