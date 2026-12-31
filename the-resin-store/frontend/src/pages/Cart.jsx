import "../index.css";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCart();

  // ================= CALCULATIONS =================

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  const deliveryCharge =
    subtotal >= 999 || subtotal === 0
      ? 0
      : 99;

  const total =
    subtotal + deliveryCharge;

  // ================= REMOVE ITEM =================

  const handleRemoveItem = (item) => {
    removeFromCart(
      item.id,
      item.selectedSize || "",
      item.selectedColor || ""
    );
  };

  return (
    <div className="cart-page">

      <Navbar />

      {/* ================= HEADER ================= */}

      <section className="cart-header">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Your Shopping Cart
        </h1>

        <p>
          Review your beautiful handmade creations.
        </p>

      </section>

      {/* ================= EMPTY CART ================= */}

      {cart.length === 0 ? (

        <section className="empty-cart">

          <div className="empty-cart-icon">
            🛒
          </div>

          <h2>
            Your Cart is Empty
          </h2>

          <p>
            Looks like you haven't added anything yet.
          </p>

          <Link
            to="/shop"
            className="continue-shopping-btn"
          >
            Shop Products →
          </Link>

        </section>

      ) : (

        <section className="cart-container">

          {/* ================= CART ITEMS ================= */}

          <div className="cart-items">

            <div className="cart-items-top">

              <div>

                <p className="cart-item-count">
                  {cart.length}{" "}
                  {cart.length === 1
                    ? "Item"
                    : "Items"}
                </p>

                <h2>
                  Your Items
                </h2>

              </div>

              <button
                type="button"
                className="clear-cart-btn"
                onClick={() => {

                  const confirmClear =
                    window.confirm(
                      "Are you sure you want to clear your cart?"
                    );

                  if (confirmClear) {
                    clearCart();
                  }

                }}
              >
                Clear Cart
              </button>

            </div>

            {/* ================= ITEMS ================= */}

            {cart.map((item) => (

              <div
                className="cart-item"
                key={`${item.id}-${item.selectedSize || ""}-${item.selectedColor || ""}`}
              >

                {/* IMAGE */}

                <div className="cart-item-image">

                  <img
                    src={
                      item.image ||
                      "https://via.placeholder.com/300x300?text=Product"
                    }
                    alt={item.name}
                  />

                </div>

                {/* DETAILS */}

                <div className="cart-item-details">

                  {item.category && (

                    <p className="cart-category">
                      {item.category}
                    </p>

                  )}

                  <h3>
                    {item.name}
                  </h3>

                  {/* SIZE */}

                  {item.selectedSize && (

                    <p className="cart-option">

                      <strong>
                        Size:
                      </strong>{" "}

                      {item.selectedSize}

                    </p>

                  )}

                  {/* COLOR */}

                  {item.selectedColor && (

                    <p className="cart-option">

                      <strong>
                        Color:
                      </strong>{" "}

                      {item.selectedColor}

                    </p>

                  )}

                  {/* PRICE */}

                  <p className="cart-item-price">

                    ₹
                    {Number(
                      item.price || 0
                    ).toLocaleString("en-IN")}

                  </p>

                  {/* QUANTITY */}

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

                    <span>
                      {item.quantity}
                    </span>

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

                {/* ================= RIGHT SIDE ================= */}

                <div className="cart-item-right">

                  <strong className="cart-item-total">

                    ₹
                    {(
                      Number(item.price || 0) *
                      Number(item.quantity || 0)
                    ).toLocaleString("en-IN")}

                  </strong>

                  <button
                    type="button"
                    className="remove-item"
                    onClick={() =>
                      handleRemoveItem(item)
                    }
                  >
                    🗑 Remove
                  </button>

                </div>

              </div>

            ))}

          </div>

          {/* ================= ORDER SUMMARY ================= */}

          <aside className="cart-summary">

            <p className="section-small">
              ORDER SUMMARY
            </p>

            <h2>
              Cart Total
            </h2>

            {/* SUBTOTAL */}

            <div className="summary-row">

              <span>
                Subtotal
              </span>

              <strong>

                ₹
                {subtotal.toLocaleString(
                  "en-IN"
                )}

              </strong>

            </div>

            {/* DELIVERY */}

            <div className="summary-row">

              <span>
                Delivery
              </span>

              <strong>

                {deliveryCharge === 0
                  ? "FREE"
                  : `₹${deliveryCharge}`}

              </strong>

            </div>

            {/* FREE DELIVERY MESSAGE */}

            {subtotal > 0 &&
              subtotal < 999 && (

              <p className="free-delivery-note">

                🎁 Add ₹
                {(999 - subtotal).toLocaleString(
                  "en-IN"
                )}{" "}
                more for FREE delivery!

              </p>

            )}

            {subtotal >= 999 && (

              <p className="free-delivery-success">
                🎉 You unlocked FREE delivery!
              </p>

            )}

            <div className="summary-divider" />

            {/* TOTAL */}

            <div className="summary-total">

              <span>
                Total
              </span>

              <strong>

                ₹
                {total.toLocaleString(
                  "en-IN"
                )}

              </strong>

            </div>

            {/* CHECKOUT */}

            <Link
              to="/checkout"
              className="checkout-btn"
            >
              Proceed to Checkout →
            </Link>

            {/* CONTINUE SHOPPING */}

            <Link
              to="/shop"
              className="continue-shopping"
            >
              ← Continue Shopping
            </Link>

          </aside>

        </section>

      )}

    </div>
  );
}

export default Cart;