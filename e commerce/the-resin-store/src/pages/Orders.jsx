import "../index.css";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Orders() {
  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  // ================= NORMAL ORDERS =================

  const orders = JSON.parse(
    localStorage.getItem("resin-orders") || "[]"
  );

  const userOrders = currentUser
    ? orders.filter(
        (order) =>
          order.userEmail?.toLowerCase() ===
          currentUser.email?.toLowerCase()
      )
    : [];

  // ================= CUSTOM ORDERS =================

  const customOrders = JSON.parse(
    localStorage.getItem("resin-custom-orders") || "[]"
  );

  const userCustomOrders = currentUser
    ? customOrders.filter(
        (order) =>
          order.userEmail?.toLowerCase() ===
          currentUser.email?.toLowerCase()
      )
    : [];

  // ================= NORMAL ORDER TRACKING =================

  const trackingSteps = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];

  const getStatusIndex = (status) => {
    const index = trackingSteps.indexOf(
      status || "Order Placed"
    );

    return index === -1 ? 0 : index;
  };

  // ================= CUSTOM ORDER TRACKING =================

  const customTrackingSteps = [
    "New Request",
    "Contacted",
    "Designing",
    "In Progress",
    "Completed",
    "Cancelled",
  ];

  const getCustomStatusIndex = (status) => {
    const index = customTrackingSteps.indexOf(
      status || "New Request"
    );

    return index === -1 ? 0 : index;
  };

  return (
    <div className="orders-page">
      <Navbar />

      {/* ================= LOGIN REQUIRED ================= */}

      {!currentUser ? (
        <>
          <div className="orders-header">
            <p className="section-small">
              THE RESIN STORE
            </p>

            <h1>
              My Orders 📦
            </h1>

            <p>
              Please login to view your orders.
            </p>
          </div>

          <div className="orders-container">
            <div className="no-orders">
              <div className="no-orders-icon">
                🔐
              </div>

              <h2>
                Login Required
              </h2>

              <p>
                Please login or create an account to view your orders.
              </p>

              <Link
                to="/login"
                className="continue-shopping"
              >
                Login to Continue →
              </Link>

              <p style={{ marginTop: "20px" }}>
                Don't have an account?{" "}

                <Link to="/signup">
                  Create Account
                </Link>
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* ================= HEADER ================= */}

          <div className="orders-header">
            <p className="section-small">
              THE RESIN STORE
            </p>

            <h1>
              My Orders 📦
            </h1>

            <p>
              Track your orders and custom order requests.
            </p>
          </div>

          <div className="orders-container">

            {/* ================= PRODUCT ORDERS ================= */}

            <div className="orders-section-title">
              <h2>
                🛍️ My Product Orders
              </h2>
            </div>

            {userOrders.length === 0 ? (
              <div className="no-orders">
                <div className="no-orders-icon">
                  📦
                </div>

                <h2>
                  No Product Orders Yet
                </h2>

                <p>
                  You haven't placed any product orders yet.
                </p>

                <Link
                  to="/shop"
                  className="continue-shopping"
                >
                  Start Shopping →
                </Link>
              </div>
            ) : (
              userOrders.map((order, orderIndex) => {
                const currentStep =
                  getStatusIndex(order.status);

                const orderItems =
                  Array.isArray(order.items)
                    ? order.items
                    : [];

                return (
                  <div
                    className="order-card"
                    key={
                      order.orderId ||
                      order.id ||
                      orderIndex
                    }
                  >
                    {/* ORDER HEADER */}

                    <div className="order-card-header">
                      <div>
                        <span>
                          Order ID
                        </span>

                        <strong>
                          {order.orderId ||
                            "N/A"}
                        </strong>
                      </div>

                      <div className="order-status">
                        {order.status ||
                          "Order Placed"}
                      </div>
                    </div>

                    {/* DATE */}

                    <div className="order-details">
                      <p>
                        <strong>
                          Order Date:
                        </strong>{" "}

                        {order.date ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          Order Time:
                        </strong>{" "}

                        {order.time ||
                          "N/A"}
                      </p>
                    </div>

                    {/* TRACKING */}

                    <div className="order-tracking">
                      <h3>
                        Order Tracking
                      </h3>

                      <div className="tracking-steps">
                        {trackingSteps.map(
                          (step, index) => {
                            const completed =
                              index <= currentStep;

                            const active =
                              index === currentStep;

                            return (
                              <div
                                className={`tracking-step ${
                                  completed
                                    ? "completed"
                                    : ""
                                } ${
                                  active
                                    ? "active"
                                    : ""
                                }`}
                                key={step}
                              >
                                <div className="tracking-circle">
                                  {completed
                                    ? "✓"
                                    : index + 1}
                                </div>

                                <span>
                                  {step}
                                </span>

                                {index <
                                  trackingSteps.length - 1 && (
                                  <div
                                    className={`tracking-line ${
                                      index < currentStep
                                        ? "completed"
                                        : ""
                                    }`}
                                  />
                                )}
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* PRODUCTS */}

                    <div className="order-products">
                      <h3>
                        Products
                      </h3>

                      {orderItems.length === 0 ? (
                        <p>
                          Product details are not available.
                        </p>
                      ) : (
                        orderItems.map(
                          (item, index) => (
                            <div
                              className="order-product"
                              key={`${item.id || "product"}-${index}`}
                            >
                              <div className="order-product-image">
                                <img
                                  src={
                                    item.image ||
                                    "https://via.placeholder.com/100x100?text=Product"
                                  }
                                  alt={
                                    item.name ||
                                    "Product"
                                  }
                                />
                              </div>

                              <div className="order-product-info">
                                <h4>
                                  {item.name ||
                                    "Product"}
                                </h4>

                                <p>
                                  ₹
                                  {Number(
                                    item.price || 0
                                  ).toLocaleString(
                                    "en-IN"
                                  )}
                                </p>

                                <p>
                                  Quantity:{" "}
                                  {item.quantity || 1}
                                </p>

                                {item.selectedSize && (
                                  <p>
                                    Size:{" "}
                                    {item.selectedSize}
                                  </p>
                                )}

                                {item.selectedColor && (
                                  <p>
                                    Color:{" "}
                                    {item.selectedColor}
                                  </p>
                                )}
                              </div>

                              <strong>
                                ₹
                                {(
                                  Number(
                                    item.price || 0
                                  ) *
                                  Number(
                                    item.quantity || 1
                                  )
                                ).toLocaleString(
                                  "en-IN"
                                )}
                              </strong>
                            </div>
                          )
                        )
                      )}
                    </div>

                  {/* PAYMENT */}

<div className="order-details">

  <p>
    <strong>
      Subtotal:
    </strong>{" "}

    ₹
    {Number(
      order.subtotal || 0
    ).toLocaleString(
      "en-IN"
    )}
  </p>

  <p>
    <strong>
      Delivery:
    </strong>{" "}

    {Number(
      order.deliveryCharge || 0
    ) === 0
      ? "FREE"
      : `₹${Number(
          order.deliveryCharge
        ).toLocaleString(
          "en-IN"
        )}`}
  </p>

  <p>
    <strong>
      Total:
    </strong>{" "}

    ₹
    {Number(
      order.total || 0
    ).toLocaleString(
      "en-IN"
    )}
  </p>

  <p>
    <strong>
      Payment Method:
    </strong>{" "}

    {order.payment ||
      order.paymentMethod ||
      "N/A"}
  </p>

  <p>
    <strong>
      Payment Status:
    </strong>{" "}

    {order.paymentStatus === "Paid"
      ? "✅ Paid"
      : "⏳ Payment Pending"}
  </p>

</div>

                    {/* DELIVERY DETAILS */}

                    <div className="order-delivery">
                      <h3>
                        Delivery Details
                      </h3>

                      <p>
                        <strong>
                          Name:
                        </strong>{" "}

                        {order.customer?.name ||
                          order.name ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          Mobile:
                        </strong>{" "}

                        {order.customer?.mobile ||
                          order.mobile ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          Address:
                        </strong>{" "}

                        {order.customer?.address ||
                          order.address ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          City:
                        </strong>{" "}

                        {order.customer?.city ||
                          order.city ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          State:
                        </strong>{" "}

                        {order.customer?.state ||
                          order.state ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          Pincode:
                        </strong>{" "}

                        {order.customer?.pincode ||
                          order.pincode ||
                          "N/A"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}

            {/* ================= CUSTOM ORDERS ================= */}

            <div className="orders-section-title custom-orders-title">
              <h2>
                ✨ My Custom Orders
              </h2>

              <p>
                Track your customized product requests.
              </p>
            </div>

            {userCustomOrders.length === 0 ? (
              <div className="no-orders">
                <div className="no-orders-icon">
                  ✨
                </div>

                <h2>
                  No Custom Orders Yet
                </h2>

                <p>
                  You haven't submitted any custom order requests yet.
                </p>

                <Link
                  to="/custom-order"
                  className="continue-shopping"
                >
                  Create Custom Order →
                </Link>
              </div>
            ) : (
              userCustomOrders.map(
                (customOrder, index) => {
                  const currentStep =
                    getCustomStatusIndex(
                      customOrder.status
                    );

                  return (
                    <div
                      className="order-card custom-order-card"
                      key={
                        customOrder.id ||
                        index
                      }
                    >
                      {/* CUSTOM ORDER HEADER */}

                      <div className="order-card-header">
                        <div>
                          <span>
                            Custom Order ID
                          </span>

                          <strong>
                            {customOrder.id ||
                              "N/A"}
                          </strong>
                        </div>

                        <div className="order-status">
                          {customOrder.status ||
                            "New Request"}
                        </div>
                      </div>

                      {/* DATE */}

                      <div className="order-details">
                        <p>
                          <strong>
                            Request Date:
                          </strong>{" "}

                          {customOrder.date ||
                            "N/A"}
                        </p>

                        <p>
                          <strong>
                            Request Time:
                          </strong>{" "}

                          {customOrder.time ||
                            "N/A"}
                        </p>
                      </div>

                      {/* CUSTOM TRACKING */}

                      <div className="order-tracking">
                        <h3>
                          Custom Order Status
                        </h3>

                        <div className="tracking-steps">
                          {customTrackingSteps.map(
                            (
                              step,
                              stepIndex
                            ) => {
                              const completed =
                                stepIndex <=
                                currentStep;

                              const active =
                                stepIndex ===
                                currentStep;

                              return (
                                <div
                                  className={`tracking-step ${
                                    completed
                                      ? "completed"
                                      : ""
                                  } ${
                                    active
                                      ? "active"
                                      : ""
                                  }`}
                                  key={step}
                                >
                                  <div className="tracking-circle">
                                    {completed
                                      ? "✓"
                                      : stepIndex + 1}
                                  </div>

                                  <span>
                                    {step}
                                  </span>

                                  {stepIndex <
                                    customTrackingSteps.length -
                                      1 && (
                                    <div
                                      className={`tracking-line ${
                                        stepIndex <
                                        currentStep
                                          ? "completed"
                                          : ""
                                      }`}
                                    />
                                  )}
                                </div>
                              );
                            }
                          )}
                        </div>
                      </div>

                      {/* CUSTOM ORDER DETAILS */}

                      <div className="custom-order-details">
                        <h3>
                          ✨ Customization Details
                        </h3>

                        <p>
                          <strong>
                            Product:
                          </strong>{" "}

                          {customOrder.productType ||
                            "N/A"}
                        </p>

                        {customOrder.size && (
                          <p>
                            <strong>
                              Preferred Size:
                            </strong>{" "}

                            {customOrder.size}
                          </p>
                        )}

                        {customOrder.nameText && (
                          <p>
                            <strong>
                              Name / Text:
                            </strong>{" "}

                            {customOrder.nameText}
                          </p>
                        )}

                        {customOrder.themeColor && (
                          <p>
                            <strong>
                              Theme / Color:
                            </strong>{" "}

                            {customOrder.themeColor}
                          </p>
                        )}

                        <p>
                          <strong>
                            Mobile:
                          </strong>{" "}

                          {customOrder.mobile ||
                            "N/A"}
                        </p>

                        <p>
                          <strong>
                            Instructions:
                          </strong>{" "}

                          {customOrder.instructions ||
                            "N/A"}
                        </p>
                      </div>

                      {/* ================= CUSTOM PAYMENT ================= */}

                      <div className="custom-payment-box">
                        <h3>
                          💳 Payment Details
                        </h3>

                        {!customOrder.price ||
                        Number(
                          customOrder.price
                        ) <= 0 ? (
                          <>
                            <p>
                              <strong>
                                Final Price:
                              </strong>{" "}

                              Waiting for admin to set the price.
                            </p>

                            <p>
                              Once the final price is added,
                              you will be able to make payment here.
                            </p>
                          </>
                        ) : (
                          <>
                            <p>
                              <strong>
                                Amount to Pay:
                              </strong>{" "}

                              ₹
                              {Number(
                                customOrder.price
                              ).toLocaleString(
                                "en-IN"
                              )}
                            </p>

                            <p>
                              <strong>
                                Payment Status:
                              </strong>{" "}

                              {customOrder.paymentStatus ===
                              "Paid"
                                ? "✅ Paid"
                                : "⏳ Payment Pending"}
                            </p>

                            {customOrder.paymentStatus !==
                              "Paid" && (
                              <Link
                                to={`/custom-payment/${customOrder.id}`}
                                className="custom-pay-btn"
                              >
                                Pay Now 💳
                              </Link>
                            )}

                            {customOrder.paymentStatus ===
                              "Paid" && (
                              <p className="payment-success-text">
                                🎉 Payment completed successfully.
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      {/* CUSTOMER PHOTO */}

                      {customOrder.photo && (
                        <div className="custom-order-images">
                          <div>
                            <h3>
                              🖼️ Uploaded Photo
                            </h3>

                            <img
                              src={
                                customOrder.photo
                              }
                              alt="Custom Order"
                            />
                          </div>
                        </div>
                      )}

                      {/* REFERENCE IMAGE */}

                      {customOrder.referenceImage && (
                        <div className="custom-order-images">
                          <div>
                            <h3>
                              🎨 Reference Design
                            </h3>

                            <img
                              src={
                                customOrder.referenceImage
                              }
                              alt="Reference Design"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Orders;