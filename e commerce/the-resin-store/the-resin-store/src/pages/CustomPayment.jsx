import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../index.css";

function CustomPayment() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [processing, setProcessing] = useState(false);

  // Your UPI details
  const upiId = "8218559357@pthdfc";
  const payeeName = "The Resin Store";

  // Current user
  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  // Custom orders
  const customOrders = JSON.parse(
    localStorage.getItem("resin-custom-orders") || "[]"
  );

  // Find current custom order
  const customOrder = customOrders.find(
    (order) =>
      String(order.id) === String(id) &&
      order.userEmail?.toLowerCase() ===
        currentUser?.email?.toLowerCase()
  );

  // Login check
  useEffect(() => {
    if (!currentUser) {
      navigate("/login", { replace: true });
    }
  }, [currentUser, navigate]);

  // If user is not logged in
  if (!currentUser) {
    return null;
  }

  // If custom order is not found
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

  // Payment amount
  const rawAmount =
    customOrder.price ??
    customOrder.paymentAmount ??
    0;

  const paymentAmount = Number(rawAmount) || 0;

  // UPI payment link
  const upiLink =
    "upi://pay" +
    "?pa=" +
    encodeURIComponent(upiId) +
    "&pn=" +
    encodeURIComponent(payeeName) +
    "&am=" +
    encodeURIComponent(paymentAmount) +
    "&cu=INR" +
    "&tn=" +
    encodeURIComponent(
      "Payment for Custom Order " + customOrder.id
    );

  // Open UPI app
  const handlePayNow = () => {
    if (paymentAmount <= 0) {
      alert("Payment amount is not available.");
      return;
    }

    window.location.href = upiLink;
  };

  // Customer confirms payment
  const handlePaymentSubmitted = () => {
    if (processing) return;

    if (paymentAmount <= 0) {
      alert("Payment amount is not available.");
      return;
    }

    setProcessing(true);

    const paymentDate = new Date();

    // Update custom order
    const updatedOrders = customOrders.map((order) => {
      if (String(order.id) === String(id)) {
        return {
          ...order,
          price: paymentAmount,
          paymentAmount: paymentAmount,
          paymentStatus: "Payment Verification Pending",
          paymentMethod: "UPI",
          paymentSubmittedDate:
            paymentDate.toLocaleDateString("en-IN"),
          paymentSubmittedTime:
            paymentDate.toLocaleTimeString("en-IN"),
          paymentSubmittedAt:
            paymentDate.toLocaleString("en-IN"),
        };
      }

      return order;
    });

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updatedOrders)
    );

    // Get existing notifications
    const existingNotifications = JSON.parse(
      localStorage.getItem("resin-notifications") || "[]"
    );

    // Create admin notification
    const customerName =
      customOrder.customerName ||
      currentUser.name ||
      "Customer";

    const newNotification = {
      id: "custom-payment-" + Date.now(),
      type: "custom-payment-verification",
      title: "Custom Payment Verification Required 💳",
      message:
        customerName +
        " submitted payment of ₹" +
        paymentAmount.toLocaleString("en-IN") +
        " for custom order " +
        customOrder.id +
        ". Please verify the payment.",
      customOrderId: customOrder.id,
      customerName: customerName,
      total: paymentAmount,
      read: false,
      date: paymentDate.toLocaleDateString("en-IN"),
      time: paymentDate.toLocaleTimeString("en-IN"),
    };

    existingNotifications.unshift(newNotification);

    localStorage.setItem(
      "resin-notifications",
      JSON.stringify(existingNotifications)
    );

    alert(
      "Payment submitted for verification! ⏳\n\nWe will verify your payment shortly."
    );

    navigate("/orders", {
      replace: true,
    });
  };

  return (
    <div className="custom-payment-page">
      <Navbar />

      <div className="custom-payment-container">
        <div className="custom-payment-header">
          <p className="section-small">
            THE RESIN STORE
          </p>

          <h1>Complete Payment 💳</h1>

          <p>
            Complete your custom order payment securely via UPI.
          </p>
        </div>

        <div className="custom-payment-card">
          {/* ORDER DETAILS */}

          <div className="payment-order-info">
            <h3>Custom Order Details</h3>

            <p>
              <strong>Product:</strong>{" "}
              {customOrder.productType || "N/A"}
            </p>

            <p>
              <strong>Order ID:</strong>{" "}
              {customOrder.id}
            </p>

            <p>
              <strong>Customer:</strong>{" "}
              {customOrder.customerName ||
                currentUser.name ||
                "N/A"}
            </p>
          </div>

          {/* AMOUNT */}

          <div className="payment-amount-box">
            <p>Amount to Pay</p>

            <h2>
              ₹
              {paymentAmount.toLocaleString("en-IN")}
            </h2>
          </div>

         {/* UPI PAYMENT */}

<div className="payment-methods">
  <h3>📱 Pay via UPI</h3>

  <p>
    Scan the QR code using Paytm, PhonePe,
    Google Pay or any UPI app.
  </p>

  <div className="upi-qr-box">
    <img
      src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
        upiLink
      )}`}
      alt="UPI Payment QR Code"
    />

    <p>
      Scan to pay
    </p>
  </div>

  <div className="upi-id-box">
    <span>UPI ID</span>

    <strong>
      {upiId}
    </strong>
  </div>
</div>

          {/* PAY NOW */}

          <button
            className="custom-pay-btn payment-page-btn"
            onClick={handlePayNow}
            disabled={paymentAmount <= 0}
          >
            Pay ₹
            {paymentAmount.toLocaleString("en-IN")}
            {" "}via UPI 📱
          </button>

          {/* PAYMENT CONFIRM */}

          <button
            type="button"
            className="custom-pay-btn payment-page-btn"
            onClick={handlePaymentSubmitted}
            disabled={
              paymentAmount <= 0 || processing
            }
          >
            {processing
              ? "Submitting..."
              : "I Have Completed Payment ✓"}
          </button>

          <p className="payment-secure-text">
            After completing the payment in your UPI app,
            return here and click{" "}
            <strong>
              I Have Completed Payment
            </strong>{" "}
            so that we can verify your payment.
          </p>

          {/* BACK */}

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