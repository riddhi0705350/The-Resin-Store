import "../index.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth, useCart } from "../context/hooks";
import Navbar from "../components/Navbar";
import { apiRequest } from "../utils/api";
import { computeCartTotals } from "../utils/pricing";
import { safeWriteJSON } from "../utils/storage";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

function createCheckoutRef() {
  return "TRS" + Date.now().toString().slice(-6);
}

function Checkout() {
  const { user: currentUser, isAuthenticated } = useAuth();
  const { cart, cartCount } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [customer, setCustomer] = useState({
    name: currentUser?.name || "",
    mobile: currentUser?.mobile || "",
    email: currentUser?.email || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    instructions: "",
  });

  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const { discount, deliveryCharge, total } = computeCartTotals(
    subtotal,
    appliedCoupon
  );
  const amountAfterDiscount = Math.max(0, subtotal - discount);

  const handleApplyCoupon = async (overrideCode) => {
    const code = String(overrideCode ?? couponCode).trim().toUpperCase();
    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    setCouponCode(code);
    setValidatingCoupon(true);
    try {
      const data = await apiRequest("/api/coupons/validate", {
        method: "POST",
        auth: false,
        body: { code, subtotal },
      });
      if (data.valid) {
        setAppliedCoupon(data.couponCode);
        setCouponMessage(`🎉 ${data.couponCode} applied! You saved ₹${data.discount.toLocaleString("en-IN")}.`);
      }
    } catch (err) {
      setAppliedCoupon("");
      setCouponMessage(`❌ ${err.message || "Invalid coupon code."}`);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setAppliedCoupon("");
    setCouponMessage("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (
      !customer.name.trim() ||
      !customer.mobile.trim() ||
      !customer.email.trim() ||
      !customer.address.trim() ||
      !customer.city.trim() ||
      !customer.state.trim() ||
      !customer.pincode.trim()
    ) {
      alert("Please fill all required delivery details.");
      return;
    }

    if (customer.mobile.length !== 10 || !/^\d+$/.test(customer.mobile)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (customer.pincode.length !== 6 || !/^\d+$/.test(customer.pincode)) {
      alert("Please enter a valid 6-digit pincode.");
      return;
    }

    const orderItems = cart.map((item) => ({
      id: String(item.id),
      name: item.name,
      category: item.category || "",
      image: item.image || "",
      price: Number(item.price || 0),
      originalPrice: Number(item.originalPrice || item.price || 0),
      quantity: Number(item.quantity || 1),
      selectedSize: item.selectedSize || "",
      selectedColor: item.selectedColor || "",
      bulkApplied: Boolean(item.bulkApplied),
      returnGiftBuilder: Boolean(item.returnGiftBuilder),
      returnGiftOccasion: item.returnGiftOccasion || "",
    }));

    const pendingOrder = {
      orderId: createCheckoutRef(),
      userEmail: currentUser?.email || "",
      customer: { ...customer },
      isGift,
      giftMessage: isGift ? giftMessage : "",
      items: orderItems,
      subtotal,
      couponCode: appliedCoupon || "",
      discount,
      deliveryCharge,
      total,
      payment: paymentMethod,
      paymentStatus: "Pending",
      status: "Payment Pending",
      estimatedDelivery: "3–7 business days",
      date: new Date().toLocaleDateString("en-IN"),
      time: new Date().toLocaleTimeString("en-IN"),
    };

    safeWriteJSON("resin-pending-order", pendingOrder);
    safeWriteJSON("customerDetails", customer);
    safeWriteJSON("orderTotal", total);
    navigate("/payment");
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <Navbar />
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <p className="section-small">RESINERA</p>
          <h1>Your Cart is Empty</h1>
          <p>Add some beautiful creations before checking out.</p>
          <Link to="/shop" className="continue-shopping">
            Go to Shop →
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="checkout-page">
        <Navbar />
        <div className="empty-cart">
          <div className="empty-cart-icon">🔐</div>
          <p className="section-small">RESINERA</p>
          <h1>Login Required</h1>
          <p>
            Please login or create an account before proceeding to checkout.
          </p>
          <Link to="/login" className="continue-shopping">
            Login to Continue →
          </Link>
          <p style={{ marginTop: "20px" }}>Don't have an account?</p>
          <Link to="/signup" style={{ color: "#925365", fontWeight: "600" }}>
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Navbar cartCount={cartCount} />

      <div className="checkout-header">
        <p className="section-small">RESINERA</p>
        <h1>Checkout ✨</h1>
        <p>Complete your details to place your order.</p>
      </div>

      <div className="checkout-container">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <p className="section-small">DELIVERY INFORMATION</p>
          <h2>Delivery Details</h2>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={customer.name}
            onChange={handleChange}
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            name="mobile"
            placeholder="10-digit mobile number"
            maxLength="10"
            value={customer.mobile}
            onChange={(e) =>
              setCustomer((prev) => ({
                ...prev,
                mobile: e.target.value.replace(/\D/g, ""),
              }))
            }
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            value={customer.email}
            onChange={handleChange}
          />

          <label>Full Address</label>
          <textarea
            name="address"
            placeholder="House No., Street, Area..."
            rows="4"
            value={customer.address}
            onChange={handleChange}
          />

          <div className="checkout-row" style={{ display: "flex" }}>
            <div>
              <label>City</label>
              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={customer.city}
                onChange={handleChange}
              />
            </div>
            <div>
              <label>State</label>
              <input
                type="text"
                name="state"
                placeholder="Enter state"
                value={customer.state}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Pincode</label>
          <input
            type="text"
            name="pincode"
            placeholder="6-digit pincode"
            maxLength="6"
            value={customer.pincode}
            onChange={(e) =>
              setCustomer((prev) => ({
                ...prev,
                pincode: e.target.value.replace(/\D/g, ""),
              }))
            }
          />

          <label>Delivery Instructions</label>
          <textarea
            name="instructions"
            placeholder="Example: Please call before delivery..."
            rows="3"
            value={customer.instructions}
            onChange={handleChange}
          />

          <div className="gift-order-box">
            <label className="gift-checkbox">
              <input
                type="checkbox"
                checked={isGift}
                onChange={(e) => setIsGift(e.target.checked)}
              />
              <span>🎁 This is a gift</span>
            </label>
            {isGift && (
              <div className="gift-message-box">
                <label>Gift Message</label>
                <textarea
                  placeholder="Write a special message for the recipient..."
                  rows="3"
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="payment-section">
            <h3>Payment Method</h3>
            <div className="payment-options-grid">
              {[
                { value: "UPI", icon: "📱", label: "UPI" },
                { value: "Card", icon: "💳", label: "Card" },
                { value: "Net Banking", icon: "🏦", label: "Net Banking" },
                { value: "Wallet", icon: "👛", label: "Wallet" },
                { value: "Cash on Delivery", icon: "💵", label: "COD" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`payment-option ${
                    paymentMethod === opt.value ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={opt.value}
                    checked={paymentMethod === opt.value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>{opt.icon}</span>
                  <strong>{opt.label}</strong>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="place-order-btn">
            Proceed to Payment ₹{total.toLocaleString("en-IN")} →
          </button>

          <Link to="/cart" className="back-to-cart">
            ← Back to Cart
          </Link>
        </form>

        <div className="checkout-summary">
          <p className="section-small">YOUR ORDER</p>
          <h2>Order Summary</h2>

          <div className="checkout-items">
            {cart.map((item, index) => (
              <div className="checkout-item" key={`${item.id}-${index}`}>
                <div className="checkout-item-image">
                  <img
                    src={item.image || PRODUCT_PLACEHOLDER}
                    alt={item.name}
                  />
                  <span>{item.quantity}</span>
                </div>

                <div className="checkout-item-info">
                  <h3>{item.name}</h3>
                  <p>₹{Number(item.price || 0).toLocaleString("en-IN")}</p>
                  {item.selectedSize && (
                    <p>
                      <strong>Size:</strong> {item.selectedSize}
                    </p>
                  )}
                  {item.selectedColor && (
                    <p>
                      <strong>Color:</strong> {item.selectedColor}
                    </p>
                  )}
                  {item.returnGiftBuilder && (
                    <p style={{ color: "#8f5963", fontWeight: 600 }}>
                      🎁 Return Gift
                    </p>
                  )}
                </div>

                <strong>
                  ₹
                  {(
                    Number(item.price || 0) * Number(item.quantity || 0)
                  ).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}
          </div>

          <hr />

          {amountAfterDiscount < 999 ? (
            <div className="free-delivery-progress">
              <div className="free-delivery-progress-text">
                🎁 Add ₹{(999 - amountAfterDiscount).toLocaleString("en-IN")}{" "}
                more for FREE delivery!
              </div>
              <div className="free-delivery-bar">
                <div
                  className="free-delivery-fill"
                  style={{
                    width: `${Math.min(
                      (amountAfterDiscount / 999) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="free-delivery-success">
              🎉 You unlocked FREE delivery!
            </div>
          )}

          <div className="coupon-box">
            <p>Have a coupon?</p>
            <div className="coupon-input-row">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                disabled={Boolean(appliedCoupon)}
              />
              {!appliedCoupon ? (
                <button
                  type="button"
                  disabled={validatingCoupon}
                  onClick={() => handleApplyCoupon()}
                >
                  {validatingCoupon ? "..." : "Apply"}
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
            {!appliedCoupon && (
              <div className="ai-coupon-hints">
                <button
                  type="button"
                  className="ai-coupon-chip"
                  onClick={() => handleApplyCoupon("FIRST10")}
                >
                  FIRST10 (10% off)
                </button>
                {subtotal >= 1500 && (
                  <button
                    type="button"
                    className="ai-coupon-chip"
                    onClick={() => handleApplyCoupon("RESIN15")}
                  >
                    RESIN15 (15% off)
                  </button>
                )}
              </div>
            )}
            {couponMessage && (
              <p className={appliedCoupon ? "coupon-success" : "coupon-error"}>
                {couponMessage}
              </p>
            )}
          </div>

          <hr />

          <div className="summary-row">
            <span>Items</span>
            <span>{cartCount}</span>
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
          </div>
          {discount > 0 && (
            <div className="summary-row" style={{ color: "#15803d" }}>
              <span>Discount ({appliedCoupon})</span>
              <strong>- ₹{discount.toLocaleString("en-IN")}</strong>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery</span>
            <strong>
              {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
            </strong>
          </div>
          <div className="summary-divider" />
          <div className="summary-total">
            <span>Total</span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
