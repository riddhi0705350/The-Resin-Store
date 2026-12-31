import "../index.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/hooks";
import { apiRequest } from "../utils/api";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

const TRACKING_STEPS = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const CUSTOM_TRACKING_STEPS = [
  "New Request",
  "Contacted",
  "Designing",
  "In Progress",
  "Completed",
];

function getStatusBadge(paymentStatus) {
  if (paymentStatus === "Paid") return "✅ Paid";
  if (paymentStatus === "Payment Verification Pending") {
    return "⏳ Verification Pending";
  }
  if (paymentStatus === "Failed") return "❌ Payment Failed";
  return "⏳ Payment Pending";
}

function Orders() {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [loading, setLoading] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;
    Promise.all([
      apiRequest("/api/orders"),
      apiRequest("/api/custom-orders"),
    ])
      .then(([ordersRes, customRes]) => {
        if (cancelled) return;
        setOrders(Array.isArray(ordersRes.orders) ? ordersRes.orders : []);
        setCustomOrders(
          Array.isArray(customRes.customOrders) ? customRes.customOrders : []
        );
      })
      .catch(() => {
        if (!cancelled) {
          setOrders([]);
          setCustomOrders([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return (
    <div className="orders-page">
      <Navbar />

      {!isAuthenticated ? (
        <>
          <div className="orders-header">
            <p className="section-small">RESINERA</p>
            <h1>My Orders 📦</h1>
            <p>Please login to view your orders.</p>
          </div>
          <div className="orders-container">
            <div className="no-orders">
              <div className="no-orders-icon">🔐</div>
              <h2>Login Required</h2>
              <p>Please login or create an account to view your orders.</p>
              <Link to="/login" className="continue-shopping">
                Login to Continue →
              </Link>
              <p style={{ marginTop: "20px" }}>
                Don't have an account? <Link to="/signup">Create Account</Link>
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="orders-header">
            <p className="section-small">RESINERA</p>
            <h1>My Orders 📦</h1>
            <p>Track your orders and custom order requests live.</p>
          </div>

          <div className="orders-container">
            {loading && <p>Loading your orders…</p>}

            <div className="orders-section-title">
              <h2>🛍️ My Product Orders</h2>
            </div>

            {!loading && orders.length === 0 ? (
              <div className="no-orders">
                <div className="no-orders-icon">📦</div>
                <h2>No Product Orders Yet</h2>
                <p>You haven't placed any product orders yet.</p>
                <Link to="/shop" className="continue-shopping">
                  Start Shopping →
                </Link>
              </div>
            ) : (
              orders.map((order, orderIndex) => {
                const isCancelled = order.status === "Cancelled";
                const currentStep = isCancelled
                  ? -1
                  : Math.max(0, TRACKING_STEPS.indexOf(order.status || "Order Placed"));
                const orderItems = Array.isArray(order.items) ? order.items : [];

                return (
                  <div
                    className="order-card"
                    key={order.orderId || order.id || orderIndex}
                  >
                    <div className="order-card-header">
                      <div>
                        <span>Order ID</span>
                        <strong>{order.orderId || "N/A"}</strong>
                      </div>
                      <div className="order-status">
                        {order.status || "Order Placed"}
                      </div>
                    </div>

                    <div className="order-details">
                      <p>
                        <strong>Order Date:</strong> {order.date || "N/A"}
                      </p>
                      <p>
                        <strong>Order Time:</strong> {order.time || "N/A"}
                      </p>
                    </div>

                    {!isCancelled && (
                      <div className="order-tracking">
                        <h3>Order Tracking</h3>
                        <div className="tracking-steps">
                          {TRACKING_STEPS.map((step, index) => {
                            const completed = index <= currentStep;
                            const active = index === currentStep;
                            return (
                              <div
                                className={`tracking-step ${
                                  completed ? "completed" : ""
                                } ${active ? "active" : ""}`}
                                key={step}
                              >
                                <div className="tracking-circle">
                                  {completed ? "✓" : index + 1}
                                </div>
                                <span>{step}</span>
                                {index < TRACKING_STEPS.length - 1 && (
                                  <div
                                    className={`tracking-line ${
                                      index < currentStep ? "completed" : ""
                                    }`}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="order-products">
                      <h3>Products</h3>
                      {orderItems.map((item, index) => (
                        <div
                          className="order-product"
                          key={`${item.id || "product"}-${index}`}
                        >
                          <div className="order-product-image">
                            <img
                              src={item.image || PRODUCT_PLACEHOLDER}
                              alt={item.name || "Product"}
                            />
                          </div>
                          <div className="order-product-info">
                            <h4>{item.name || "Product"}</h4>
                            <p>
                              ₹{Number(item.price || 0).toLocaleString("en-IN")} ×{" "}
                              {item.quantity || 1}
                            </p>
                            {item.selectedSize && <p>Size: {item.selectedSize}</p>}
                            {item.selectedColor && (
                              <p>Color: {item.selectedColor}</p>
                            )}
                            {item.returnGiftBuilder && (
                              <p style={{ color: "#8f5963", fontWeight: 600 }}>
                                🎁 Return Gift ({item.returnGiftOccasion || "Bulk"})
                              </p>
                            )}
                          </div>
                          <strong>
                            ₹
                            {(
                              Number(item.price || 0) * Number(item.quantity || 1)
                            ).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div className="order-details">
                      <p>
                        <strong>Subtotal:</strong> ₹
                        {Number(order.subtotal || 0).toLocaleString("en-IN")}
                      </p>
                      {Number(order.discount || 0) > 0 && (
                        <p style={{ color: "#15803d" }}>
                          <strong>Discount ({order.couponCode}):</strong> - ₹
                          {Number(order.discount).toLocaleString("en-IN")}
                        </p>
                      )}
                      <p>
                        <strong>Delivery:</strong>{" "}
                        {Number(order.deliveryCharge || 0) === 0
                          ? "FREE"
                          : `₹${Number(order.deliveryCharge).toLocaleString("en-IN")}`}
                      </p>
                      <p>
                        <strong>Total:</strong> ₹
                        {Number(order.total || 0).toLocaleString("en-IN")}
                      </p>
                      <p>
                        <strong>Payment:</strong>{" "}
                        {order.payment || "N/A"} ({getStatusBadge(order.paymentStatus)})
                      </p>
                      {order.isGift && order.giftMessage && (
                        <p>
                          <strong>🎁 Gift Message:</strong> {order.giftMessage}
                        </p>
                      )}
                    </div>

                    <div className="order-delivery">
                      <h3>Delivery Details</h3>
                      <p>
                        <strong>{order.customer?.name || "N/A"}</strong> •{" "}
                        {order.customer?.mobile || "N/A"}
                      </p>
                      <p>
                        {order.customer?.address || "N/A"},{" "}
                        {order.customer?.city || ""}, {order.customer?.state || ""}{" "}
                        - {order.customer?.pincode || ""}
                      </p>
                    </div>
                  </div>
                );
              })
            )}

            <div className="orders-section-title custom-orders-title">
              <h2>✨ My Custom Orders</h2>
              <p>Track your customized product and return gift quote requests.</p>
            </div>

            {!loading && customOrders.length === 0 ? (
              <div className="no-orders">
                <div className="no-orders-icon">✨</div>
                <h2>No Custom Orders Yet</h2>
                <p>You haven't submitted any custom order requests yet.</p>
                <Link to="/custom-order" className="continue-shopping">
                  Create Custom Order →
                </Link>
              </div>
            ) : (
              customOrders.map((customOrder, index) => {
                const isCancelled = customOrder.status === "Cancelled";
                const currentStep = isCancelled
                  ? -1
                  : Math.max(
                      0,
                      CUSTOM_TRACKING_STEPS.indexOf(
                        customOrder.status || "New Request"
                      )
                    );

                return (
                  <div
                    className="order-card custom-order-card"
                    key={customOrder.id || index}
                  >
                    <div className="order-card-header">
                      <div>
                        <span>Custom Order ID</span>
                        <strong>{customOrder.id || "N/A"}</strong>
                      </div>
                      <div className="order-status">
                        {customOrder.status || "New Request"}
                      </div>
                    </div>

                    <div className="order-details">
                      <p>
                        <strong>Request Date:</strong> {customOrder.date || "N/A"}
                      </p>
                      <p>
                        <strong>Request Time:</strong> {customOrder.time || "N/A"}
                      </p>
                    </div>

                    {!isCancelled && (
                      <div className="order-tracking">
                        <h3>Custom Order Status</h3>
                        <div className="tracking-steps">
                          {CUSTOM_TRACKING_STEPS.map((step, stepIndex) => {
                            const completed = stepIndex <= currentStep;
                            const active = stepIndex === currentStep;
                            return (
                              <div
                                className={`tracking-step ${
                                  completed ? "completed" : ""
                                } ${active ? "active" : ""}`}
                                key={step}
                              >
                                <div className="tracking-circle">
                                  {completed ? "✓" : stepIndex + 1}
                                </div>
                                <span>{step}</span>
                                {stepIndex < CUSTOM_TRACKING_STEPS.length - 1 && (
                                  <div
                                    className={`tracking-line ${
                                      stepIndex < currentStep ? "completed" : ""
                                    }`}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="custom-order-details">
                      <h3>✨ Customization Details</h3>
                      <p>
                        <strong>Type:</strong> {customOrder.orderType || "Custom Order"} —{" "}
                        {customOrder.productType || "N/A"}
                      </p>
                      {customOrder.occasion && (
                        <p><strong>Occasion:</strong> {customOrder.occasion}</p>
                      )}
                      {customOrder.quantity && (
                        <p><strong>Quantity:</strong> {customOrder.quantity} pcs</p>
                      )}
                      {customOrder.size && (
                        <p><strong>Preferred Size:</strong> {customOrder.size}</p>
                      )}
                      {customOrder.nameText && (
                        <p><strong>Name / Text:</strong> {customOrder.nameText}</p>
                      )}
                      {customOrder.themeColor && (
                        <p><strong>Theme / Color:</strong> {customOrder.themeColor}</p>
                      )}
                      <p><strong>Mobile:</strong> {customOrder.mobile || "N/A"}</p>
                      <p>
                        <strong>Instructions:</strong>{" "}
                        {customOrder.instructions || "N/A"}
                      </p>
                    </div>

                    <div className="custom-payment-box">
                      <h3>💳 Payment Details</h3>
                      {!customOrder.price || Number(customOrder.price) <= 0 ? (
                        <p>
                          <strong>Final Price:</strong> Waiting for admin to set
                          your custom quote.
                        </p>
                      ) : (
                        <>
                          <p>
                            <strong>Amount:</strong> ₹
                            {Number(customOrder.price).toLocaleString("en-IN")}
                          </p>
                          <p>
                            <strong>Payment Status:</strong>{" "}
                            {getStatusBadge(customOrder.paymentStatus)}
                          </p>
                          {customOrder.paymentStatus !== "Paid" &&
                            customOrder.paymentStatus !==
                              "Payment Verification Pending" && (
                              <Link
                                to={`/custom-payment/${customOrder.id}`}
                                className="custom-pay-btn"
                              >
                                Pay Now 💳
                              </Link>
                            )}
                          {customOrder.paymentStatus ===
                            "Payment Verification Pending" && (
                            <p style={{ color: "#92400e", marginTop: "8px" }}>
                              We received your payment confirmation and are
                              verifying it shortly.
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Orders;
