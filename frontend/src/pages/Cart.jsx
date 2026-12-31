import "../index.css";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/hooks";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";
import { getCartItemKey } from "../utils/pricing";

function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCart();

  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const deliveryCharge = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const total = subtotal + deliveryCharge;

  return (
    <div className="cart-page">
      <Navbar />

      <section className="cart-header">
        <p className="section-small">RESINERA</p>
        <h1>Your Shopping Cart</h1>
        <p>Review your beautiful handmade creations.</p>
      </section>

      {cart.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/shop" className="continue-shopping-btn">
            Shop Products →
          </Link>
        </section>
      ) : (
        <section className="cart-container">
          <div className="cart-items">
            <div className="cart-items-top">
              <div>
                <p className="cart-item-count">
                  {cart.length} {cart.length === 1 ? "Item" : "Items"}
                </p>
                <h2>Your Items</h2>
              </div>

              <button
                type="button"
                className="clear-cart-btn"
                onClick={() => {
                  if (
                    window.confirm("Are you sure you want to clear your cart?")
                  ) {
                    clearCart();
                  }
                }}
              >
                Clear Cart
              </button>
            </div>

            {cart.map((item) => (
              <div className="cart-item" key={getCartItemKey(item)}>
                <div className="cart-item-image">
                  <img
                    src={item.image || PRODUCT_PLACEHOLDER}
                    alt={item.name}
                  />
                </div>

                <div className="cart-item-details">
                  {item.category && (
                    <p className="cart-category">{item.category}</p>
                  )}
                  <h3>{item.name}</h3>
                  {item.returnGiftBuilder && (
                    <div className="return-gift-cart-label">
                      🎁 Return Gift Order
                      {item.returnGiftOccasion && (
                        <span> • {item.returnGiftOccasion}</span>
                      )}
                    </div>
                  )}
                  {item.selectedSize && (
                    <p className="cart-option">
                      <strong>Size:</strong> {item.selectedSize}
                    </p>
                  )}
                  {item.selectedColor && (
                    <p className="cart-option">
                      <strong>Color:</strong> {item.selectedColor}
                    </p>
                  )}
                  <p className="cart-item-price">
                    ₹{Number(item.price || 0).toLocaleString("en-IN")}
                  </p>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        decreaseQuantity(
                          item.id,
                          item.selectedSize || "",
                          item.selectedColor || ""
                        )
                      }
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        increaseQuantity(
                          item.id,
                          item.selectedSize || "",
                          item.selectedColor || ""
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-right">
                  <strong className="cart-item-total">
                    ₹
                    {(
                      Number(item.price || 0) * Number(item.quantity || 0)
                    ).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    className="remove-item"
                    onClick={() =>
                      removeFromCart(
                        item.id,
                        item.selectedSize || "",
                        item.selectedColor || ""
                      )
                    }
                  >
                    🗑 Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="cart-summary">
            <p className="section-small">ORDER SUMMARY</p>
            <h2>Cart Total</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <strong>
                {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
              </strong>
            </div>

            {subtotal > 0 && subtotal < 999 && (
              <p className="free-delivery-note">
                🎁 Add ₹{(999 - subtotal).toLocaleString("en-IN")} more for FREE
                delivery!
              </p>
            )}

            {subtotal >= 999 && (
              <p className="free-delivery-success">
                🎉 You unlocked FREE delivery!
              </p>
            )}

            <p className="free-delivery-note" style={{ marginTop: "8px" }}>
              Use <strong>FIRST10</strong> (10% off) or{" "}
              <strong>RESIN15</strong> (15% off ₹1,500+) at checkout!
            </p>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <Link to="/checkout" className="checkout-btn">
              Proceed to Checkout →
            </Link>
            <Link to="/shop" className="continue-shopping">
              ← Continue Shopping
            </Link>
          </aside>
        </section>
      )}
    </div>
  );
}

export default Cart;
