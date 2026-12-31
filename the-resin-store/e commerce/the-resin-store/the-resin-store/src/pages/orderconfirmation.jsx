import "../index.css";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function OrderConfirmation() {
  const order = JSON.parse(
    localStorage.getItem("lastOrder") || "null"
  );

  if (!order) {
    return (
      <div className="trs-confirm-page">
        <Navbar />

        <main className="trs-confirm-wrapper">
          <div className="trs-no-order">
            <div className="trs-success-circle">📦</div>

            <h1>No Order Found</h1>

            <p>
              We couldn't find your recent order.
            </p>

            <Link to="/shop" className="trs-primary-btn">
              Start Shopping
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="trs-confirm-page">
      <Navbar />

      <main className="trs-confirm-wrapper">

        {/* SUCCESS SECTION */}

        <section className="trs-success-section">

          <div className="trs-success-circle">
            ✓
          </div>

          <p className="trs-brand-text">
            THE RESIN STORE
          </p>

          <h1>
            Order Placed Successfully!
          </h1>

          <p className="trs-success-message">
            Thank you for shopping with us. Your beautiful handmade
            creation is now being prepared.
          </p>

          <div className="trs-order-id">
            <span>ORDER ID</span>

            <strong>
              {order.orderId}
            </strong>
          </div>

        </section>


        {/* ORDER SUMMARY */}

        <section className="trs-summary-grid">

          <div className="trs-summary-card">
            <span>ORDER STATUS</span>

            <strong className="trs-status-text">
              {order.status || "Order Placed"}
            </strong>
          </div>

          <div className="trs-summary-card">
            <span>PAYMENT METHOD</span>

            <strong>
              {order.payment ||
                order.paymentMethod ||
                "UPI"}
            </strong>
          </div>

          <div className="trs-summary-card">
            <span>TOTAL AMOUNT</span>

            <strong>
              ₹
              {Number(
                order.total || 0
              ).toLocaleString("en-IN")}
            </strong>
          </div>

        </section>


        {/* MAIN CONTENT */}

        <section className="trs-content-grid">

          {/* PRODUCTS */}

          <div className="trs-products-card">

            <div className="trs-card-heading">
              <div>
                <h2>
                  Ordered Products
                </h2>

                <p>
                  Your order items
                </p>
              </div>

              <span>
                {order.items?.length || 0} Items
              </span>
            </div>


            <div className="trs-product-list">

              {order.items?.map(
                (item, index) => (
                  <div
                    className="trs-product-row"
                    key={`${item.id || "product"}-${index}`}
                  >

                    <div className="trs-product-image">
                      <img
                        src={
                          item.image ||
                          "https://via.placeholder.com/100x100?text=Product"
                        }
                        alt={
                          item.name || "Product"
                        }
                      />

                      <span>
                        ×{item.quantity || 1}
                      </span>
                    </div>


                    <div className="trs-product-info">

                      {item.category && (
                        <p className="trs-product-category">
                          {item.category}
                        </p>
                      )}

                      <h3>
                        {item.name || "Product"}
                      </h3>

                      <div className="trs-product-options">

                        {item.selectedSize && (
                          <span>
                            Size: {item.selectedSize}
                          </span>
                        )}

                        {item.selectedColor && (
                          <span>
                            Color: {item.selectedColor}
                          </span>
                        )}

                      </div>

                    </div>


                    <div className="trs-product-price">

                      <strong>
                        ₹
                        {(
                          Number(item.price || 0) *
                          Number(item.quantity || 1)
                        ).toLocaleString("en-IN")}
                      </strong>

                      <small>
                        ₹
                        {Number(
                          item.price || 0
                        ).toLocaleString("en-IN")}
                        {" "}each
                      </small>

                    </div>

                  </div>
                )
              )}

            </div>

          </div>


          {/* DELIVERY */}

          <aside className="trs-delivery-card">

            <h2>
              Delivery Details
            </h2>

            <div className="trs-delivery-line">
              <span>👤</span>

              <div>
                <strong>
                  {order.customer?.name || "N/A"}
                </strong>

                <p>
                  Customer
                </p>
              </div>
            </div>


            <div className="trs-delivery-line">
              <span>📍</span>

              <div>
                <strong>
                  Delivery Address
                </strong>

                <p>
                  {order.customer?.address || "N/A"}
                </p>

                <p>
                  {order.customer?.city || ""}
                  {order.customer?.city &&
                  order.customer?.state
                    ? ", "
                    : ""}

                  {order.customer?.state || ""}

                  {order.customer?.pincode
                    ? ` - ${order.customer.pincode}`
                    : ""}
                </p>
              </div>
            </div>


            <div className="trs-delivery-line">
              <span>📱</span>

              <div>
                <strong>
                  {order.customer?.mobile || "N/A"}
                </strong>

                <p>
                  Mobile Number
                </p>
              </div>
            </div>

          </aside>

        </section>


        {/* BUTTONS */}

        <div className="trs-confirm-actions">

          <Link
            to="/orders"
            className="trs-primary-btn"
          >
            View My Orders
          </Link>

          <Link
            to="/shop"
            className="trs-secondary-btn"
          >
            Continue Shopping
          </Link>

        </div>

      </main>
    </div>
  );
}

export default OrderConfirmation;