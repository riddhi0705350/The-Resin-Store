import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/hooks";
import { apiRequest } from "../utils/api";
import "../index.css";

function CustomPayment() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();

  const [customOrder, setCustomOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const upiId = "8218559357@pthdfc";
  const payeeName = "Resinera";

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    let cancelled = false;
    apiRequest(`/api/custom-orders/${encodeURIComponent(id)}`)
      .then((data) => {
        if (!cancelled) setCustomOrder(data.customOrder || null);
      })
      .catch(() => {
        if (!cancelled) setCustomOrder(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="orders-page">
        <Navbar />
        <div className="orders-container">
          <p>Loading payment details…</p>
        </div>
      </div>
    );
  }

  if (!customOrder) {
    return (
      <div className="orders-page">
        <Navbar />
        <div className="orders-container">
          <div className="no-orders">
            <div className="no-orders-icon">❌</div>
            <h2>Custom Order Not Found</h2>
            <p>This custom order could not be found.</p>
            <button
              type="button"
              className="continue-shopping"
              onClick={() => navigate("/orders")}
            >
              Back to My Orders →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const paymentAmount = Number(customOrder.price ?? customOrder.paymentAmount ?? 0) || 0;

  const upiLink =
    `upi://pay?pa=${encodeURIComponent(upiId)}` +
    `&pn=${encodeURIComponent(payeeName)}` +
    `&am=${encodeURIComponent(paymentAmount)}` +
    `&cu=INR&tn=${encodeURIComponent("Payment for Custom Order " + customOrder.id)}`;

  const handlePayNow = () => {
    if (paymentAmount <= 0) {
      alert("Payment amount is not available.");
      return;
    }
    window.location.href = upiLink;
  };

  const handlePaymentSubmitted = async () => {
    if (processing || paymentAmount <= 0) return;

    setProcessing(true);
    try {
      await apiRequest(
        `/api/custom-orders/${encodeURIComponent(id)}/payment-submitted`,
        { method: "POST" }
      );
      alert("Payment submitted for verification! ⏳ We will verify it shortly.");
      navigate("/orders", { replace: true });
    } catch (err) {
      alert(err.message || "Could not submit payment verification.");
      setProcessing(false);
    }
  };

  return (
    <div className="custom-payment-page">
      <Navbar />
      <div className="custom-payment-container">
        <div className="custom-payment-header">
          <p className="section-small">RESINERA</p>
          <h1>Complete Payment 💳</h1>
          <p>Complete your custom order payment securely via UPI.</p>
        </div>

        <div className="custom-payment-card">
          <div className="payment-order-info">
            <h3>Custom Order Details</h3>
            <p><strong>Product:</strong> {customOrder.productType || "N/A"}</p>
            <p><strong>Order ID:</strong> {customOrder.id}</p>
            <p>
              <strong>Customer:</strong>{" "}
              {customOrder.customerName || currentUser?.name || "N/A"}
            </p>
          </div>

          <div className="payment-amount-box">
            <p>Amount to Pay</p>
            <h2>₹{paymentAmount.toLocaleString("en-IN")}</h2>
          </div>

          <div className="payment-methods">
            <h3>📱 Pay via UPI</h3>
            <p>Scan using Paytm, PhonePe, Google Pay or any UPI app.</p>
            <div className="upi-qr-box">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
                  upiLink
                )}`}
                alt="UPI Payment QR Code"
              />
              <p>Scan to pay</p>
            </div>
            <div className="upi-id-box">
              <span>UPI ID</span>
              <strong>{upiId}</strong>
            </div>
          </div>

          <button
            type="button"
            className="custom-pay-btn payment-page-btn"
            onClick={handlePayNow}
            disabled={paymentAmount <= 0}
          >
            Pay ₹{paymentAmount.toLocaleString("en-IN")} via UPI 📱
          </button>

          <button
            type="button"
            className="custom-pay-btn payment-page-btn"
            onClick={handlePaymentSubmitted}
            disabled={paymentAmount <= 0 || processing}
          >
            {processing ? "Submitting..." : "I Have Completed Payment ✓"}
          </button>

          <button
            type="button"
            className="cancel-payment-btn"
            onClick={() => navigate("/orders")}
            disabled={processing}
          >
            ← Back to My Orders
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomPayment;
