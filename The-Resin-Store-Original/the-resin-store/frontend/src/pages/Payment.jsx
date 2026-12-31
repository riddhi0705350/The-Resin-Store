import "../index.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Navbar from "../components/Navbar";

function Payment() {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [order, setOrder] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const pendingOrder = JSON.parse(
      localStorage.getItem("resin-pending-order") || "null"
    );

    if (!pendingOrder) {
      navigate("/checkout");
      return;
    }

    setOrder(pendingOrder);
  }, [navigate]);

  const handlePayment = () => {
    if (!order) return;

    setProcessing(true);

    setTimeout(() => {
      const completedOrder = {
        ...order,

        paymentStatus: "Paid",

        status: "Order Placed",

        paidAt: new Date().toLocaleString(
          "en-IN"
        ),
      };
// ================= UPDATE PRODUCT STOCK =================

const savedProducts = JSON.parse(
  localStorage.getItem("resin-products") || "[]"
);

const updatedProducts = savedProducts.map(
  (product) => {
    const orderedItem = completedOrder.items?.find(
      (item) =>
        String(item.id) === String(product.id)
    );

    if (
      orderedItem &&
      product.stock !== undefined
    ) {
      return {
        ...product,

        stock: Math.max(
          0,
          Number(product.stock || 0) -
            Number(orderedItem.quantity || 1)
        ),
      };
    }

    return product;
  }
);

localStorage.setItem(
  "resin-products",
  JSON.stringify(updatedProducts)
);
      // ================= SAVE ORDER =================

      const existingOrders = JSON.parse(
        localStorage.getItem("resin-orders") || "[]"
      );

      existingOrders.unshift(
        completedOrder
      );

      localStorage.setItem(
        "resin-orders",
        JSON.stringify(existingOrders)
      );

      // ================= SAVE LAST ORDER =================

      localStorage.setItem(
        "lastOrder",
        JSON.stringify(completedOrder)
      );

      // ================= CREATE ADMIN NOTIFICATION =================

      const existingNotifications = JSON.parse(
        localStorage.getItem(
          "resin-notifications"
        ) || "[]"
      );

      const newNotification = {
        id: Date.now(),

        type: "new-order",

        title: "New Order Received! 🎉",

        message:
          `${completedOrder.customer.name} placed an order of ₹${completedOrder.total.toLocaleString(
            "en-IN"
          )}`,

        orderId:
          completedOrder.orderId,

        customerName:
          completedOrder.customer.name,

        total:
          completedOrder.total,

        read: false,

        date:
          new Date().toLocaleDateString(
            "en-IN"
          ),

        time:
          new Date().toLocaleTimeString(
            "en-IN"
          ),
      };

      existingNotifications.unshift(
        newNotification
      );

      localStorage.setItem(
        "resin-notifications",
        JSON.stringify(
          existingNotifications
        )
      );

      // ================= REMOVE PENDING ORDER =================

      localStorage.removeItem(
        "resin-pending-order"
      );

      // ================= CLEAR CART =================

      clearCart();

      // ================= GO TO CONFIRMATION =================

      navigate(
        "/order-confirmation"
      );
    }, 1500);
  };

  if (!order) {
    return (
      <div className="checkout-page">
        <Navbar />

        <div className="empty-cart">
          <h2>
            Loading Payment...
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <Navbar />

      <div className="payment-container">

        <div className="payment-card">

          <p className="section-small">
            THE RESIN STORE
          </p>

          <h1>
            Complete Payment 💳
          </h1>

          <p className="payment-subtitle">
            Complete your payment securely to place your order.
          </p>

          <div className="payment-order-info">

            <div className="payment-info-row">
              <span>
                Order ID
              </span>

              <strong>
                {order.orderId}
              </strong>
            </div>

            <div className="payment-info-row">
              <span>
                Payment Method
              </span>

              <strong>
                {order.payment}
              </strong>
            </div>

            <div className="payment-info-row">
              <span>
                Customer
              </span>

              <strong>
                {order.customer.name}
              </strong>
            </div>

          </div>

          <div className="payment-total">

            <span>
              Amount to Pay
            </span>

            <h2>
              ₹
              {Number(
                order.total || 0
              ).toLocaleString(
                "en-IN"
              )}
            </h2>

          </div>

          <div className="payment-method-box">

            {order.payment === "UPI" && (
              <>
                <div className="payment-big-icon">
                  📱
                </div>

                <h3>
                  Pay using UPI
                </h3>

                <p>
                  You will be securely redirected to complete your UPI payment.
                </p>
              </>
            )}

            {order.payment === "Card" && (
              <>
                <div className="payment-big-icon">
                  💳
                </div>

                <h3>
                  Pay using Card
                </h3>

                <p>
                  Complete your payment securely using your Credit or Debit Card.
                </p>
              </>
            )}

            {order.payment === "Net Banking" && (
              <>
                <div className="payment-big-icon">
                  🏦
                </div>

                <h3>
                  Net Banking
                </h3>

                <p>
                  Pay securely using your bank account.
                </p>
              </>
            )}

            {order.payment === "Wallet" && (
              <>
                <div className="payment-big-icon">
                  👛
                </div>

                <h3>
                  Wallet Payment
                </h3>

                <p>
                  Pay securely using your preferred wallet.
                </p>
              </>
            )}

          </div>

          <button
            className="pay-now-btn"
            onClick={handlePayment}
            disabled={processing}
          >
            {processing
              ? "Processing Payment..."
              : `Pay ₹${Number(
                  order.total || 0
                ).toLocaleString(
                  "en-IN"
                )} Securely`}
          </button>

          <button
            className="cancel-payment-btn"
            onClick={() =>
              navigate("/checkout")
            }
            disabled={processing}
          >
            ← Back to Checkout
          </button>

          <p className="payment-secure-text">
            🔒 Your payment information is secure.
          </p>

        </div>

      </div>
    </div>
  );
}

export default Payment;