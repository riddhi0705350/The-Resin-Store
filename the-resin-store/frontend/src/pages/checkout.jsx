import "../index.css";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useState } from "react";
import Navbar from "../components/Navbar";

function Checkout() {
  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  const { cart, cartCount } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("UPI");

  // ================= COUPON =================

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

  // ================= CUSTOMER =================

  const [customer, setCustomer] = useState({
    name: currentUser?.name || "",
    mobile: currentUser?.mobile || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // ================= SUBTOTAL =================

  const subtotal = cart.reduce(
    (sum, item) =>
      sum +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  // ================= COUPON DISCOUNT =================

  const discount =
    appliedCoupon === "FIRST10"
      ? Math.round(subtotal * 0.1)
      : 0;

  const amountAfterDiscount =
    subtotal - discount;

  // ================= DELIVERY =================

  const deliveryCharge =
    amountAfterDiscount === 0
      ? 0
      : amountAfterDiscount >= 999
      ? 0
      : 99;

  // ================= FINAL TOTAL =================

  const total =
    amountAfterDiscount +
    deliveryCharge;

  // ================= APPLY COUPON =================

  const handleApplyCoupon = () => {
    const code =
      couponCode.trim().toUpperCase();

    if (!code) {
      setCouponMessage(
        "Please enter a coupon code."
      );

      return;
    }

    if (code === "FIRST10") {
      setAppliedCoupon("FIRST10");

      setCouponMessage(
        "🎉 FIRST10 applied! You got 10% OFF."
      );
    } else {
      setAppliedCoupon("");

      setCouponMessage(
        "❌ Invalid coupon code."
      );
    }
  };

  // ================= REMOVE COUPON =================

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setAppliedCoupon("");
    setCouponMessage("");
  };

  // ================= CUSTOMER CHANGE =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= PLACE ORDER =================

  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (
      !customer.name.trim() ||
      !customer.mobile.trim() ||
      !customer.address.trim() ||
      !customer.city.trim() ||
      !customer.state.trim() ||
      !customer.pincode.trim()
    ) {
      alert(
        "Please fill all delivery details."
      );

      return;
    }

    if (
      customer.mobile.length !== 10 ||
      !/^\d+$/.test(customer.mobile)
    ) {
      alert(
        "Please enter a valid 10-digit mobile number."
      );

      return;
    }

    if (
      customer.pincode.length !== 6 ||
      !/^\d+$/.test(customer.pincode)
    ) {
      alert(
        "Please enter a valid 6-digit pincode."
      );

      return;
    }

    // ================= ORDER ITEMS =================

    const orderItems = cart.map(
      (item) => ({
        id: item.id,

        name: item.name,

        category:
          item.category || "",

        image:
          item.image || "",

        price: Number(
          item.price || 0
        ),

        quantity: Number(
          item.quantity || 1
        ),

        selectedSize:
          item.selectedSize || "",

        selectedColor:
          item.selectedColor || "",
      })
    );

    // ================= PENDING ORDER =================

    const pendingOrder = {
      orderId:
        "TRS" +
        Date.now()
          .toString()
          .slice(-6),

      userEmail:
        currentUser?.email || "",

      customer: {
        ...customer,
      },

      items:
        orderItems,

      subtotal:
        subtotal,

      couponCode:
        appliedCoupon || "",

      discount:
        discount,

      deliveryCharge:
        deliveryCharge,

      total:
        total,

      payment:
        paymentMethod,

      paymentStatus:
        "Pending",

      status:
        "Payment Pending",

      date:
        new Date().toLocaleDateString(
          "en-IN"
        ),

      time:
        new Date().toLocaleTimeString(
          "en-IN"
        ),
    };

    // ================= SAVE PENDING ORDER =================

    localStorage.setItem(
      "resin-pending-order",
      JSON.stringify(pendingOrder)
    );

    // ================= SAVE CUSTOMER DETAILS =================

    localStorage.setItem(
      "customerDetails",
      JSON.stringify(customer)
    );

    localStorage.setItem(
      "orderTotal",
      JSON.stringify(total)
    );

    // ================= GO TO PAYMENT PAGE =================

    navigate("/payment");
  };

  // ================= EMPTY CART =================

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <Navbar />

        <div className="empty-cart">
          <div className="empty-cart-icon">
            🛒
          </div>

          <p className="section-small">
            THE RESIN STORE
          </p>

          <h1>
            Your Cart is Empty
          </h1>

          <p>
            Add some beautiful creations before checking out.
          </p>

          <Link
            to="/shop"
            className="continue-shopping"
          >
            Go to Shop →
          </Link>
        </div>
      </div>
    );
  }

  // ================= LOGIN REQUIRED =================

  if (!currentUser) {
    return (
      <div className="checkout-page">
        <Navbar />

        <div className="empty-cart">
          <div className="empty-cart-icon">
            🔐
          </div>

          <p className="section-small">
            THE RESIN STORE
          </p>

          <h1>
            Login Required
          </h1>

          <p>
            Please login or create an account before proceeding to checkout.
          </p>

          <Link
            to="/login"
            className="continue-shopping"
          >
            Login to Continue →
          </Link>

          <p
            style={{
              marginTop: "20px",
            }}
          >
            Don't have an account?{" "}

            <Link to="/signup">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Navbar />

      <div className="checkout-header">
        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Checkout ✨
        </h1>

        <p>
          Complete your details to place your order.
        </p>
      </div>

      <div className="checkout-container">

        {/* ================= FORM ================= */}

        <form
          className="checkout-form"
          onSubmit={handlePlaceOrder}
        >
          <p className="section-small">
            DELIVERY INFORMATION
          </p>

          <h2>
            Delivery Details
          </h2>

          <label>
            Full Name
          </label>

          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={customer.name}
            onChange={handleChange}
          />

          <label>
            Mobile Number
          </label>

          <input
            type="tel"
            name="mobile"
            placeholder="10-digit mobile number"
            maxLength="10"
            value={customer.mobile}
            onChange={handleChange}
          />

          <label>
            Full Address
          </label>

          <textarea
            name="address"
            placeholder="House No., Street, Area..."
            rows="4"
            value={customer.address}
            onChange={handleChange}
          />

          <div className="checkout-row">

            <div>
              <label>
                City
              </label>

              <input
                type="text"
                name="city"
                placeholder="City"
                value={customer.city}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>
                State
              </label>

              <input
                type="text"
                name="state"
                placeholder="State"
                value={customer.state}
                onChange={handleChange}
              />
            </div>

          </div>

          <label>
            Pincode
          </label>

          <input
            type="text"
            name="pincode"
            placeholder="6-digit pincode"
            maxLength="6"
            value={customer.pincode}
            onChange={handleChange}
          />

          {/* ================= PAYMENT ================= */}

          <div className="payment-section">

            <p className="section-small">
              PAYMENT
            </p>

            <h3>
              Payment Method
            </h3>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="UPI"
                checked={
                  paymentMethod === "UPI"
                }
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
              />

              <span className="payment-icon">
                📱
              </span>

              <div>
                <strong>
                  UPI
                </strong>

                <p>
                  Pay securely using UPI.
                </p>
              </div>

            </label>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="Card"
                checked={
                  paymentMethod === "Card"
                }
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
              />

              <span className="payment-icon">
                💳
              </span>

              <div>
                <strong>
                  Credit / Debit Card
                </strong>

                <p>
                  Pay securely using your card.
                </p>
              </div>

            </label>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="Net Banking"
                checked={
                  paymentMethod === "Net Banking"
                }
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
              />

              <span className="payment-icon">
                🏦
              </span>

              <div>
                <strong>
                  Net Banking
                </strong>

                <p>
                  Pay using your bank account.
                </p>
              </div>

            </label>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="Wallet"
                checked={
                  paymentMethod === "Wallet"
                }
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
              />

              <span className="payment-icon">
                👛
              </span>

              <div>
                <strong>
                  Wallet
                </strong>

                <p>
                  Pay using your preferred wallet.
                </p>
              </div>

            </label>

          </div>

          <button
            type="submit"
            className="place-order-btn"
          >
            Proceed to Payment ₹
            {total.toLocaleString(
              "en-IN"
            )} →
          </button>

          <Link
            to="/cart"
            className="back-to-cart"
          >
            ← Back to Cart
          </Link>

        </form>

        {/* ================= ORDER SUMMARY ================= */}

        <div className="checkout-summary">

          <p className="section-small">
            YOUR ORDER
          </p>

          <h2>
            Order Summary
          </h2>

          <div className="checkout-items">

            {cart.map(
              (item, index) => (

                <div
                  className="checkout-item"
                  key={`${item.id}-${item.selectedSize || ""}-${item.selectedColor || ""}-${index}`}
                >

                  <div className="checkout-item-image">

                    <img
                      src={
                        item.image ||
                        "https://via.placeholder.com/300x300?text=Product"
                      }
                      alt={item.name}
                    />

                    <span>
                      {item.quantity}
                    </span>

                  </div>

                  <div className="checkout-item-info">

                    <h3>
                      {item.name}
                    </h3>

                    <p>
                      ₹
                      {Number(
                        item.price || 0
                      ).toLocaleString(
                        "en-IN"
                      )}
                    </p>

                    {item.selectedSize && (
                      <p className="checkout-option">

                        <strong>
                          Size:
                        </strong>{" "}

                        {item.selectedSize}

                      </p>
                    )}

                    {item.selectedColor && (
                      <p className="checkout-option">

                        <strong>
                          Color:
                        </strong>{" "}

                        {item.selectedColor}

                      </p>
                    )}

                    <p className="checkout-option">

                      <strong>
                        Quantity:
                      </strong>{" "}

                      {item.quantity}

                    </p>

                  </div>

                  <strong>
                    ₹
                    {(
                      Number(
                        item.price || 0
                      ) *
                      Number(
                        item.quantity || 0
                      )
                    ).toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                </div>

              )
            )}

          </div>

          <hr />

          {/* ================= COUPON ================= */}

          <div className="coupon-box">

            <p>
              <strong>
                Have a coupon?
              </strong>
            </p>

            <div className="coupon-input-row">

              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) =>
                  setCouponCode(
                    e.target.value
                  )
                }
                disabled={
                  !!appliedCoupon
                }
              />

              {!appliedCoupon ? (

                <button
                  type="button"
                  onClick={handleApplyCoupon}
                >
                  Apply
                </button>

              ) : (

                <button
                  type="button"
                  className="remove-coupon-btn"
                  onClick={handleRemoveCoupon}
                >
                  Remove
                </button>

              )}

            </div>

            {couponMessage && (

              <p
                className={
                  appliedCoupon
                    ? "coupon-success"
                    : "coupon-error"
                }
              >
                {couponMessage}
              </p>

            )}

          </div>

          <hr />

          <div className="summary-row">

            <span>
              Items
            </span>

            <span>
              {cartCount}
            </span>

          </div>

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

          {discount > 0 && (

            <div className="summary-row discount-row">

              <span>
                🎉 Coupon Discount
              </span>

              <strong>
                - ₹
                {discount.toLocaleString(
                  "en-IN"
                )}
              </strong>

            </div>

          )}

          <div className="summary-row">

            <span>
              Shipping
            </span>

            <span>
              {deliveryCharge === 0
                ? "FREE"
                : `₹${deliveryCharge}`}
            </span>

          </div>

          <hr />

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

          <div className="secure-checkout">
            🔒 Secure Checkout
          </div>

        </div>

      </div>
    </div>
  );
}

export default Checkout;