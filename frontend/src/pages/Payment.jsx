import "../index.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/hooks";
import Navbar from "../components/Navbar";
import { apiRequest, fetchProductsCached } from "../utils/api";
import { safeReadJSON, safeRemoveKey, safeWriteJSON } from "../utils/storage";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

function Payment() {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [order] = useState(() => safeReadJSON("resin-pending-order", null));
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!order) {
      navigate("/checkout", { replace: true });
    }
  }, [order, navigate]);

  const handlePayment = async () => {
    if (!order || processing) return;

    setProcessing(true);
    try {
      const data = await apiRequest("/api/orders", {
        method: "POST",
        body: {
          items: order.items,
          customer: order.customer,
          couponCode: order.couponCode || "",
          isGift: Boolean(order.isGift),
          giftMessage: order.giftMessage || "",
          payment: order.payment,
        },
      });

      const completedOrder = data.order;
      safeWriteJSON("lastOrder", completedOrder);
      safeRemoveKey("resin-pending-order");
      clearCart();
      await fetchProductsCached();
      navigate("/order-confirmation", { replace: true });
    } catch (err) {
      alert(err.message || "Could not complete your order. Please try again.");
      setProcessing(false);
    }
  };

  if (!order) {
    return (
      <div className="payment-page">
        <Navbar />
        <div className="payment-loading">
          <div className="payment-loader">⌛</div>
          <p>Redirecting to checkout…</p>
        </div>
      </div>
    );
  }

  const isCOD = order.payment === "Cash on Delivery";

  const paymentDetails = {
    UPI: {
      icon: "📱",
      title: "UPI Payment",
      text: "Pay instantly using your preferred UPI app.",
    },
    Card: {
      icon: "💳",
      title: "Card Payment",
      text: "Pay securely using your Credit or Debit Card.",
    },
    "Net Banking": {
      icon: "🏦",
      title: "Net Banking",
      text: "Complete your payment securely through your bank.",
    },
    Wallet: {
      icon: "👛",
      title: "Wallet Payment",
      text: "Pay using your preferred digital wallet.",
    },
    "Cash on Delivery": {
      icon: "💵",
      title: "Cash on Delivery",
      text: "Pay in cash when your order is delivered.",
    },
  };

  const currentPayment = paymentDetails[order.payment] || paymentDetails.UPI;

  return (
    <div className="payment-page">
      <Navbar />

      <main className="payment-wrapper">
        <div className="payment-heading">
          <p className="section-small">RESINERA</p>
          <h1>Secure Payment</h1>
          <p>One final step to place your order ✨</p>
        </div>

        <div className="payment-layout">
          <section className="payment-main-card">
            <div className="payment-top-line">
              <div>
                <span className="payment-label">CHECKOUT REF</span>
                <strong>{order.orderId}</strong>
              </div>
              <span className="payment-secure-badge">🔒 Secure</span>
            </div>

            <div className="selected-payment">
              <div className="selected-payment-icon">{currentPayment.icon}</div>
              <div className="selected-payment-text">
                <span>Selected Payment</span>
                <strong>{currentPayment.title}</strong>
                <p>{currentPayment.text}</p>
              </div>
            </div>

            <div className="payment-action-box">
              <div className="payment-action-icon">{currentPayment.icon}</div>
              <div>
                <h3>
                  {isCOD ? "Confirm your order" : `Pay using ${order.payment}`}
                </h3>
                <p>
                  {isCOD
                    ? "Your order will be confirmed and payment will be collected at delivery."
                    : "Click below to confirm your payment and place your order directly in our system."}
                </p>
              </div>
            </div>

            <div className="payment-amount-box">
              <span>
                {isCOD ? "Amount payable on delivery" : "Amount to Pay"}
              </span>
              <strong>₹{Number(order.total || 0).toLocaleString("en-IN")}</strong>
            </div>

            <button
              type="button"
              className="pay-now-btn"
              onClick={handlePayment}
              disabled={processing}
            >
              {processing ? (
                <>
                  <span className="payment-spinner">◌</span> Processing...
                </>
              ) : (
                <>
                  {isCOD
                    ? "Confirm Order"
                    : `Pay ₹${Number(order.total || 0).toLocaleString("en-IN")}`}
                  <span>→</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="cancel-payment-btn"
              onClick={() => navigate("/checkout")}
              disabled={processing}
            >
              ← Back to Checkout
            </button>

            <div className="payment-trust">
              <span>🔒 Secure</span>
              <span>•</span>
              <span>✓ Safe Checkout</span>
              <span>•</span>
              <span>✓ Server-Verified Stock</span>
            </div>
          </section>

          <aside className="payment-summary-card">
            <div className="payment-summary-header">
              <div>
                <span className="payment-label">YOUR ORDER</span>
                <h2>Order Summary</h2>
              </div>
              <span className="payment-items-count">
                {order.items?.length || 0} item
                {order.items?.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="payment-items">
              {order.items?.map((item, index) => (
                <div className="payment-item" key={`${item.id}-${index}`}>
                  <div className="payment-item-image">
                    <img
                      src={item.image || PRODUCT_PLACEHOLDER}
                      alt={item.name}
                    />
                    <span>{item.quantity}</span>
                  </div>
                  <div className="payment-item-info">
                    <strong>{item.name}</strong>
                    {item.selectedSize && <small>Size: {item.selectedSize}</small>}
                    {item.selectedColor && (
                      <small>Color: {item.selectedColor}</small>
                    )}
                    <small>
                      ₹{Number(item.price || 0).toLocaleString("en-IN")} ×{" "}
                      {item.quantity}
                    </small>
                  </div>
                  <strong className="payment-item-price">
                    ₹
                    {(
                      Number(item.price || 0) * Number(item.quantity || 0)
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="payment-summary-lines">
              <div>
                <span>Subtotal</span>
                <strong>
                  ₹{Number(order.subtotal || 0).toLocaleString("en-IN")}
                </strong>
              </div>
              {Number(order.discount || 0) > 0 && (
                <div className="payment-discount">
                  <span>🎉 Discount ({order.couponCode})</span>
                  <strong>
                    - ₹{Number(order.discount || 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              )}
              <div>
                <span>Delivery</span>
                <strong>
                  {Number(order.deliveryCharge || 0) === 0
                    ? "FREE"
                    : `₹${Number(order.deliveryCharge || 0).toLocaleString("en-IN")}`}
                </strong>
              </div>
            </div>

            <div className="payment-final-total">
              <span>Total</span>
              <strong>₹{Number(order.total || 0).toLocaleString("en-IN")}</strong>
            </div>

            <div className="payment-delivery-note">
              🚚 Estimated delivery <strong>3–7 business days</strong>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Payment;
