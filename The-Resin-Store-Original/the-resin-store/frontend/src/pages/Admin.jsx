import "../index.css";
import { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";

function Admin() {
  const navigate = useNavigate();

  // ================= ADMIN LOGIN CHECK =================

  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  // ================= NOTIFICATIONS =================

  const [notifications, setNotifications] = useState([]);

  const [showNotifications, setShowNotifications] =
    useState(false);

  useEffect(() => {
    const savedNotifications = JSON.parse(
      localStorage.getItem("resin-notifications") || "[]"
    );

    setNotifications(savedNotifications);
  }, []);

  const unreadNotifications =
    notifications.filter(
      (notification) => !notification.read
    ).length;

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
  };

  const markAllNotificationsRead = () => {
    const updatedNotifications =
      notifications.map(
        (notification) => ({
          ...notification,
          read: true,
        })
      );

    localStorage.setItem(
      "resin-notifications",
      JSON.stringify(updatedNotifications)
    );

    setNotifications(updatedNotifications);
  };


  // ================= ADMIN LOGOUT =================

  const handleAdminLogout = () => {
    localStorage.removeItem("resin-current-user");

    localStorage.removeItem(
      "resin-admin-logged-in"
    );

    alert(
      "Admin logged out successfully."
    );

    navigate("/admin-login");
  };

  // ================= EMPTY PRODUCT =================

  const emptyProduct = {
    name: "",
    category: "",
    price: "",
    sizes: "",
    colors: "",
    description: "",
    stock: "",
    bestseller: false,
  };

  // ================= PRODUCT STATES =================

  const [showForm, setShowForm] =
    useState(false);

  // ================= CUSTOM SUCCESS POPUP =================

  const [successPopup, setSuccessPopup] =
    useState({
      show: false,
      message: "",
    });

  const showSuccessPopup = (message) => {
    setSuccessPopup({
      show: true,
      message,
    });

    setTimeout(() => {
      setSuccessPopup({
        show: false,
        message: "",
      });
    }, 2200);
  };

  const [imagePreview, setImagePreview] =
    useState("");

  const [editingId, setEditingId] =
    useState(null);

  const [product, setProduct] =
    useState(emptyProduct);

  const [products, setProducts] =
    useState(() => {
      return JSON.parse(
        localStorage.getItem(
          "resin-products"
        ) || "[]"
      );
    });

  // ================= NORMAL ORDERS =================

  const [orders, setOrders] =
    useState(() => {
      return JSON.parse(
        localStorage.getItem(
          "resin-orders"
        ) || "[]"
      );
    });

  const [showOrders, setShowOrders] =
    useState(false);

  // ================= CUSTOM ORDERS =================

  const [customOrders, setCustomOrders] =
    useState(() => {
      return JSON.parse(
        localStorage.getItem(
          "resin-custom-orders"
        ) || "[]"
      );
    });

  const [showCustomOrders, setShowCustomOrders] =
    useState(false);

  // ================= ADMIN NAVIGATION =================

  const [activeSection, setActiveSection] =
    useState("products");

  // ================= NORMAL ORDER STATUS =================

  const trackingSteps = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  // ================= CUSTOM ORDER STATUS =================

  const customOrderSteps = [
    "New Request",
    "Contacted",
    "Designing",
    "In Progress",
    "Completed",
    "Cancelled",
  ];

  // ================= CUSTOM ORDER STATUS UPDATE =================

  const handleCustomOrderStatus = (
    orderId,
    newStatus
  ) => {
    const updatedCustomOrders =
      customOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: newStatus,
            }
          : order
      );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updatedCustomOrders)
    );

    setCustomOrders(updatedCustomOrders);

    alert(
      `Custom order status updated to "${newStatus}".`
    );
  };

  // ================= SET CUSTOM ORDER PRICE =================

  const handleCustomOrderPrice = (
    orderId,
    price
  ) => {
    if (!price || Number(price) <= 0) {
      alert(
        "Please enter a valid final price."
      );

      return;
    }

    const updatedCustomOrders =
      customOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,

              price: Number(price),

              paymentAmount:
                Number(price),

              paymentStatus:
                order.paymentStatus ===
                "Paid"
                  ? "Paid"
                  : "Payment Pending",
            }
          : order
      );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updatedCustomOrders)
    );

    setCustomOrders(updatedCustomOrders);

    alert(
      "Final price added successfully!"
    );
  };

  // ================= UPDATE NORMAL PAYMENT STATUS =================

  const handlePaymentStatus = (
    orderId,
    newPaymentStatus
  ) => {
    const updatedOrders =
      orders.map((order) =>
        order.orderId === orderId
          ? {
              ...order,
              paymentStatus:
                newPaymentStatus,
            }
          : order
      );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(updatedOrders)
    );

    setOrders(updatedOrders);

    alert(
      `Payment status updated to "${newPaymentStatus}".`
    );
  };

  // ================= UPDATE CUSTOM PAYMENT STATUS =================

  const handleCustomPaymentStatus = (
    orderId,
    newPaymentStatus
  ) => {
    const updatedCustomOrders =
      customOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              paymentStatus:
                newPaymentStatus,
            }
          : order
      );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updatedCustomOrders)
    );

    setCustomOrders(updatedCustomOrders);

    alert(
      `Payment status updated to "${newPaymentStatus}".`
    );
  };

  // ================= DASHBOARD STATISTICS =================

  const totalProducts =
    products.length;

  const totalOrders =
    orders.length;

  const pendingOrders =
    orders.filter(
      (order) =>
        !order.status ||
        order.status === "Order Placed" ||
        order.status === "Processing"
    ).length;

  const deliveredOrders =
    orders.filter(
      (order) =>
        order.status === "Delivered"
    ).length;

  const totalSales =
    orders
      .filter(
        (order) =>
          order.status !== "Cancelled"
      )
      .reduce(
        (total, order) =>
          total +
          Number(
            order.total || 0
          ),
        0
      );

  // ================= PRODUCT INPUT =================

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setProduct({
      ...product,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    });
  };

  // ================= PRODUCT IMAGE =================

  const handleImageChange = (e) => {
    const file =
      e.target.files[0];

    if (!file) return;

    const reader =
      new FileReader();

    reader.onloadend = () => {
      setImagePreview(
        reader.result
      );
    };

    reader.readAsDataURL(file);
  };

  // ================= SAVE PRODUCT =================

  const handleSaveProduct = (
    e
  ) => {
    e.preventDefault();

    if (
      !product.name ||
      !product.category ||
      !product.price ||
      !product.description
    ) {
      alert(
        "Please fill Product Name, Category, Price and Description."
      );

      return;
    }

    const finalImage =
      imagePreview ||
      (editingId
        ? products.find(
            (item) =>
              item.id === editingId
          )?.image
        : "");

    if (!finalImage) {
      alert(
        "Please select a product image."
      );

      return;
    }

    const formattedProduct = {
      ...product,

      id:
        editingId ||
        Date.now(),

      price:
        Number(
          product.price
        ),

      sizes:
        product.sizes
          .split(",")
          .map(
            (size) =>
              size.trim()
          )
          .filter(Boolean),

      colors:
        product.colors
          .split(",")
          .map(
            (color) =>
              color.trim()
          )
          .filter(Boolean),

      stock:
        Number(
          product.stock || 0
        ),

      image:
        finalImage,
    };

    let updatedProducts;

    if (editingId) {
      updatedProducts =
        products.map(
          (item) =>
            item.id === editingId
              ? formattedProduct
              : item
        );

      showSuccessPopup(
        "Product updated successfully! ✨"
      );
    } else {
      updatedProducts = [
        ...products,
        formattedProduct,
      ];

      showSuccessPopup(
        "Product added successfully! 🎉"
      );
    }

    localStorage.setItem(
      "resin-products",
      JSON.stringify(updatedProducts)
    );

    setProducts(updatedProducts);

    resetForm();
  };

  // ================= EDIT PRODUCT =================

  const handleEdit = (
    item
  ) => {
    setProduct({
      name:
        item.name || "",

      category:
        item.category || "",

      price:
        item.price || "",

      sizes:
        Array.isArray(
          item.sizes
        )
          ? item.sizes.join(", ")
          : item.sizes || "",

      colors:
        Array.isArray(
          item.colors
        )
          ? item.colors.join(", ")
          : item.colors || "",

      description:
        item.description || "",

      stock:
        item.stock || "",

      bestseller:
        item.bestseller ||
        false,
    });

    setImagePreview(
      item.image || ""
    );

    setEditingId(
      item.id
    );

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ================= DELETE PRODUCT =================

  const handleDelete = (
    id
  ) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this product?"
      );

    if (!confirmDelete)
      return;

    const updatedProducts =
      products.filter(
        (item) =>
          item.id !== id
      );

    localStorage.setItem(
      "resin-products",
      JSON.stringify(updatedProducts)
    );

    setProducts(
      updatedProducts
    );

    alert(
      "Product deleted successfully."
    );
  };

  // ================= RESET PRODUCT FORM =================

  const resetForm = () => {
    setProduct(
      emptyProduct
    );

    setImagePreview(
      ""
    );

    setEditingId(
      null
    );

    setShowForm(
      false
    );
  };

  // ================= UPDATE NORMAL ORDER STATUS =================

  const handleOrderStatus = (
    orderId,
    newStatus
  ) => {
    const updatedOrders =
      orders.map(
        (order) =>
          order.orderId ===
          orderId
            ? {
                ...order,
                status:
                  newStatus,
              }
            : order
      );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(updatedOrders)
    );

    setOrders(
      updatedOrders
    );

    alert(
      `Order ${orderId} status updated to "${newStatus}".`
    );
  };

  // ================= DELETE NORMAL ORDER =================

  const handleDeleteOrder = (
    orderId
  ) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this order?"
      );

    if (!confirmDelete)
      return;

    const updatedOrders =
      orders.filter(
        (order) =>
          order.orderId !==
          orderId
      );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(updatedOrders)
    );

    setOrders(
      updatedOrders
    );

    alert(
      "Order deleted successfully."
    );
  };

  // ================= DELETE CUSTOM ORDER =================

  const handleDeleteCustomOrder = (
    orderId
  ) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this custom order request?"
      );

    if (!confirmDelete)
      return;

    const updatedCustomOrders =
      customOrders.filter(
        (order) =>
          order.id !==
          orderId
      );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updatedCustomOrders)
    );

    setCustomOrders(
      updatedCustomOrders
    );

    alert(
      "Custom order request deleted successfully."
    );
  };

  // ================= FINAL ADMIN ACCESS CHECK =================

  const isAdmin =
  currentUser?.role === "admin" ||
  localStorage.getItem("resin-admin-logged-in") === "true";

if (!isAdmin) {
  return <Navigate to="/admin-login" replace />;
}

  return (
    <div className="admin-page">

      {/* ================= NAVBAR ================= */}

      <nav className="navbar admin-navbar">

        <div className="admin-brand">
          <span className="admin-brand-name">The Resin Store</span>
          <span className="admin-brand-badge">ADMIN</span>
        </div>

        <div className="admin-nav-links">

          <button
            className={activeSection === "products" ? "active" : ""}
            onClick={() => {
              setActiveSection("products");
              setShowOrders(false);
              setShowCustomOrders(false);
              setShowForm(false);
            }}
          >
            🛍️ Product Manager
          </button>

          <button
            className={activeSection === "sales" ? "active" : ""}
            onClick={() => {
              setActiveSection("sales");
              setShowOrders(false);
              setShowCustomOrders(false);
              setShowForm(false);
            }}
          >
            💰 Sales
          </button>

          <button
            className={activeSection === "orders" ? "active" : ""}
            onClick={() => {
              setActiveSection("orders");
              setShowOrders(true);
              setShowCustomOrders(false);
              setShowForm(false);
            }}
          >
            📦 Orders
            {orders.length > 0 && (
              <span className="admin-nav-count">{orders.length}</span>
            )}
          </button>

          <button
            className={activeSection === "custom" ? "active" : ""}
            onClick={() => {
              setActiveSection("custom");
              setShowOrders(false);
              setShowCustomOrders(true);
              setShowForm(false);
            }}
          >
            ✨ Custom Orders
            {customOrders.length > 0 && (
              <span className="admin-nav-count">{customOrders.length}</span>
            )}
          </button>

          <button
            className={activeSection === "track" ? "active" : ""}
            onClick={() => {
              setActiveSection("track");
              setShowOrders(false);
              setShowCustomOrders(false);
              setShowForm(false);
            }}
          >
            🚚 Track Orders
          </button>

        </div>

        <div className="admin-navbar-actions">

          <div className="admin-notification-wrapper">
            <button
              className="admin-notification-btn"
              onClick={handleNotificationClick}
              title="Notifications"
            >
              🔔
              {unreadNotifications > 0 && (
                <span className="admin-notification-count">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="admin-notification-dropdown">
                <div className="admin-notification-header">
                  <div>
                    <h3>Notifications</h3>
                    <p>
                      {unreadNotifications > 0
                        ? `${unreadNotifications} unread notification${unreadNotifications > 1 ? "s" : ""}`
                        : "No unread notifications"}
                    </p>
                  </div>

                  {notifications.length > 0 && (
                    <button
                      className="mark-read-btn"
                      onClick={markAllNotificationsRead}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="admin-notification-list">
                  {notifications.length === 0 ? (
                    <div className="admin-no-notifications">
                      <div>🔔</div>
                      <p>No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        className={`admin-notification-item ${notification.read ? "" : "unread"}`}
                        key={notification.id}
                      >
                        <div className="notification-icon">📦</div>
                        <div className="notification-content">
                          <strong>{notification.title}</strong>
                          <p>{notification.message}</p>
                          <small>
                            {notification.date} • {notification.time}
                          </small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button className="admin-logout-btn" onClick={handleAdminLogout}>
            🚪 Logout
          </button>

        </div>
      </nav>

      {/* ================= HEADER ================= */}

      <section className="admin-header">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          {activeSection === "products" && "Product Manager"}
          {activeSection === "sales" && "Sales"}
          {activeSection === "orders" && "Customer Orders"}
          {activeSection === "custom" && "Custom Orders"}
          {activeSection === "track" && "Track Orders"}
        </h1>

        <p>
          {activeSection === "products" && "Add, edit and manage your products."}
          {activeSection === "sales" && "View sales, revenue and payment overview."}
          {activeSection === "orders" && "View customer details, products and order payments."}
          {activeSection === "custom" && "Manage customer customisation requests."}
          {activeSection === "track" && "Update and monitor customer order delivery status."}
        </p>

      </section>

      {/* ================= DASHBOARD ================= */}

      <div className="admin-dashboard">

        <div className="admin-stat-card">

          <span className="admin-stat-icon">
            🛍️
          </span>

          <div>

            <p>
              Total Products
            </p>

            <h2>
              {totalProducts}
            </h2>

          </div>

        </div>

        <div className="admin-stat-card">

          <span className="admin-stat-icon">
            📦
          </span>

          <div>

            <p>
              Total Orders
            </p>

            <h2>
              {totalOrders}
            </h2>

          </div>

        </div>

        <div className="admin-stat-card">

          <span className="admin-stat-icon">
            ⏳
          </span>

          <div>

            <p>
              Pending Orders
            </p>

            <h2>
              {pendingOrders}
            </h2>

          </div>

        </div>

        <div className="admin-stat-card">

          <span className="admin-stat-icon">
            🚚
          </span>

          <div>

            <p>
              Delivered Orders
            </p>

            <h2>
              {deliveredOrders}
            </h2>

          </div>

        </div>

        <div className="admin-stat-card">

          <span className="admin-stat-icon">
            💰
          </span>

          <div>

            <p>
              Total Sales
            </p>

            <h2>

              ₹
              {totalSales.toLocaleString(
                "en-IN"
              )}

            </h2>

          </div>

        </div>

      </div>

      {/* ================= NORMAL ORDERS ================= */}

      {activeSection === "orders" ? (

        <section className="admin-orders-section">

          <div className="admin-products-header">

            <div>

              <p className="section-small">
                CUSTOMER ORDERS
              </p>

              <h2>
                Manage Orders
              </h2>

            </div>

            <span className="product-count">
              {orders.length} Orders
            </span>

          </div>

          {orders.length === 0 ? (

            <div className="admin-empty">

              <div>
                📦
              </div>

              <h3>
                No Orders Yet
              </h3>

              <p>
                Customer orders will appear here.
              </p>

            </div>

          ) : (

            <div className="admin-orders-list">

              {orders.map(
                (order) => (

                  <div
                    className="admin-order-card"
                    key={order.orderId}
                  >

                    <div className="admin-order-header">

                      <div>

                        <p className="admin-order-label">
                          ORDER ID
                        </p>

                        <h3>
                          {order.orderId}
                        </h3>

                      </div>

                      <div className="admin-order-date">

                        <span>
                          {order.date || "N/A"}
                        </span>

                        <span>
                          {order.time || ""}
                        </span>

                      </div>

                    </div>

                    <div className="admin-order-customer">

                      <h4>
                        👤 Customer Details
                      </h4>

                      <p>
                        <strong>
                          Name:
                        </strong>{" "}
                        {order.customer?.name || "N/A"}
                      </p>

                      <p>
                        <strong>
                          Email:
                        </strong>{" "}
                        {order.userEmail || "N/A"}
                      </p>

                      <p>
                        <strong>
                          Mobile:
                        </strong>{" "}
                        {order.customer?.mobile || "N/A"}
                      </p>

                      <p>
                        <strong>
                          Address:
                        </strong>{" "}

                        {order.customer?.address
                          ? `${order.customer.address}, ${
                              order.customer.city || ""
                            }, ${
                              order.customer.state || ""
                            } - ${
                              order.customer.pincode || ""
                            }`
                          : "N/A"}

                      </p>

                    </div>

                    <div className="admin-order-products">

                      <h4>
                        🛍️ Products
                      </h4>

                      {order.items?.map(
                        (item, index) => (

                          <div
                            className="admin-order-product"
                            key={`${item.id}-${index}`}
                          >

                            <img
                              src={
                                item.image ||
                                "https://via.placeholder.com/80x80?text=Product"
                              }
                              alt={item.name}
                            />

                            <div>

                              <strong>
                                {item.name}
                              </strong>

                              <p>
                                Quantity:{" "}
                                {item.quantity}
                              </p>

                              <p>

                                Price: ₹
                                {Number(
                                  item.price || 0
                                ).toLocaleString(
                                  "en-IN"
                                )}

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

                          </div>

                        )
                      )}

                    </div>

                    <div className="order-details">

                      <p>

                        <strong>
                          Subtotal:
                        </strong>{" "}

                        ₹
                        {Number(
                          order.subtotal || 0
                        ).toLocaleString("en-IN")}

                      </p>

                      {Number(
                        order.discount || 0
                      ) > 0 && (

                        <p>

                          <strong>

                            Discount
                            {order.couponCode
                              ? ` (${order.couponCode})`
                              : ""}:

                          </strong>{" "}

                          -₹
                          {Number(
                            order.discount || 0
                          ).toLocaleString("en-IN")}

                        </p>

                      )}

                      <p>

                        <strong>
                          Delivery:
                        </strong>{" "}

                        {Number(
                          order.deliveryCharge || 0
                        ) === 0
                          ? "FREE"
                          : `₹${Number(
                              order.deliveryCharge || 0
                            ).toLocaleString("en-IN")}`}

                      </p>

                      <p>

                        <strong>
                          Total:
                        </strong>{" "}

                        ₹
                        {Number(
                          order.total || 0
                        ).toLocaleString("en-IN")}

                      </p>

                    </div>

                    <div className="admin-order-summary">

                      <div>

                        <span>
                          Payment Method
                        </span>

                        <strong>
                          {order.payment ||
                            order.paymentMethod ||
                            "N/A"}
                        </strong>

                      </div>

                      <div>

                        <span>
                          Payment Status
                        </span>

                        <strong>

                          {order.paymentStatus ===
                          "Paid"
                            ? "✅ Paid"
                            : "⏳ Pending"}

                        </strong>

                      </div>

                      <div>

                        <span>
                          Total
                        </span>

                        <strong>

                          ₹
                          {Number(
                            order.total || 0
                          ).toLocaleString("en-IN")}

                        </strong>

                      </div>

                    </div>

                    <div className="admin-order-status">

                      <div>

                        <p className="admin-order-label">
                          PAYMENT STATUS
                        </p>

                        <strong>
                          {order.paymentStatus ||
                            "Pending"}
                        </strong>

                      </div>

                      <select
                        value={
                          order.paymentStatus ||
                          "Pending"
                        }
                        onChange={(e) =>
                          handlePaymentStatus(
                            order.orderId,
                            e.target.value
                          )
                        }
                      >

                        <option value="Pending">
                          Pending
                        </option>

                        <option value="Paid">
                          Paid
                        </option>

                        <option value="Failed">
                          Failed
                        </option>

                        <option value="Refunded">
                          Refunded
                        </option>

                      </select>

                    </div>

                    <div className="admin-order-status">

                      <div>

                        <p className="admin-order-label">
                          ORDER STATUS
                        </p>

                        <strong>
                          {order.status ||
                            "Order Placed"}
                        </strong>

                      </div>

                      <select
                        value={
                          order.status ||
                          "Order Placed"
                        }
                        onChange={(e) =>
                          handleOrderStatus(
                            order.orderId,
                            e.target.value
                          )
                        }
                      >

                        {trackingSteps.map(
                          (status) => (

                            <option
                              key={status}
                              value={status}
                            >
                              {status}
                            </option>

                          )
                        )}

                      </select>

                    </div>

                    <div className="admin-order-actions">

                      <button
                        className="admin-delete-btn"
                        onClick={() =>
                          handleDeleteOrder(
                            order.orderId
                          )
                        }
                      >
                        🗑️ Delete Order
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

      ) : activeSection === "custom" ? (

        <section className="admin-orders-section">

          <div className="admin-products-header">

            <div>

              <p className="section-small">
                CUSTOM ORDER REQUESTS
              </p>

              <h2>
                Manage Custom Orders
              </h2>

            </div>

            <span className="product-count">
              {customOrders.length} Requests
            </span>

          </div>

          {customOrders.length === 0 ? (

            <div className="admin-empty">

              <div>
                ✨
              </div>

              <h3>
                No Custom Orders Yet
              </h3>

              <p>
                Customer customisation requests will appear here.
              </p>

            </div>

          ) : (

            <div className="admin-orders-list">

              {customOrders.map(
                (order) => (

                  <div
                    className="admin-order-card"
                    key={order.id}
                  >

                    <div className="admin-order-header">

                      <div>

                        <p className="admin-order-label">
                          CUSTOM ORDER ID
                        </p>

                        <h3>
                          {order.id}
                        </h3>

                      </div>

                      <div className="admin-order-date">

                        <span>
                          {order.date || "N/A"}
                        </span>

                        <span>
                          {order.time || ""}
                        </span>

                      </div>

                    </div>

                    <div className="admin-order-customer">

                      <h4>
                        👤 Customer Details
                      </h4>

                      <p>

                        <strong>
                          Name:
                        </strong>{" "}

                        {order.customerName || "N/A"}

                      </p>

                      <p>

                        <strong>
                          Email:
                        </strong>{" "}

                        {order.userEmail || "N/A"}

                      </p>

                      <p>

                        <strong>
                          Mobile:
                        </strong>{" "}

                        {order.mobile || "N/A"}

                      </p>

                    </div>

                    <div className="admin-order-products">

                      <h4>
                        ✨ Customisation Details
                      </h4>

                      <p>

                        <strong>
                          Product Type:
                        </strong>{" "}

                        {order.productType || "N/A"}

                      </p>

                      <p>

                        <strong>
                          Preferred Size:
                        </strong>{" "}

                        {order.size ||
                          "Not specified"}

                      </p>

                      <p>

                        <strong>
                          Name / Text:
                        </strong>{" "}

                        {order.nameText ||
                          "Not provided"}

                      </p>

                      <p>

                        <strong>
                          Theme / Color:
                        </strong>{" "}

                        {order.themeColor ||
                          "Not specified"}

                      </p>

                      <p>

                        <strong>
                          Instructions:
                        </strong>{" "}

                        {order.instructions ||
                          "Not provided"}

                      </p>

                    </div>

                    {order.photo && (

                      <div className="admin-custom-image">

                        <h4>
                          🖼️ Customer Photo
                        </h4>

                        <img
                          src={order.photo}
                          alt="Customer Upload"
                        />

                      </div>

                    )}

                    {order.referenceImage && (

                      <div className="admin-custom-image">

                        <h4>
                          🎨 Reference Image
                        </h4>

                        <img
                          src={
                            order.referenceImage
                          }
                          alt="Reference Design"
                        />

                      </div>

                    )}

                    <div className="admin-custom-payment">

                      <h4>
                        💰 Custom Order Payment
                      </h4>

                      <p>

                        <strong>
                          Final Price:
                        </strong>{" "}

                        {order.price
                          ? `₹${Number(
                              order.price
                            ).toLocaleString("en-IN")}`
                          : "Not added yet"}

                      </p>

                      <p>

                        <strong>
                          Payment Status:
                        </strong>{" "}

                        {order.paymentStatus ===
                        "Paid"
                          ? "✅ Paid"
                          : order.price
                          ? "⏳ Payment Pending"
                          : "Price Pending"}

                      </p>

                      <div className="admin-custom-price-input">

                        <input
                          type="number"
                          min="0"
                          placeholder="Enter final price"
                          defaultValue={
                            order.price || ""
                          }
                          id={`custom-price-${order.id}`}
                        />

                        <button
                          type="button"
                          onClick={() => {

                            const priceInput =
                              document.getElementById(
                                `custom-price-${order.id}`
                              );

                            if (!priceInput) {
                              return;
                            }

                            handleCustomOrderPrice(
                              order.id,
                              priceInput.value
                            );

                          }}
                        >
                          Set Price
                        </button>

                      </div>

                    </div>

                    {order.price && (

                      <div className="admin-order-status">

                        <div>

                          <p className="admin-order-label">
                            PAYMENT STATUS
                          </p>

                          <strong>

                            {order.paymentStatus ||
                              "Payment Pending"}

                          </strong>

                        </div>

                        <select
                          value={
                            order.paymentStatus ||
                            "Payment Pending"
                          }
                          onChange={(e) =>
                            handleCustomPaymentStatus(
                              order.id,
                              e.target.value
                            )
                          }
                        >

                          <option value="Payment Pending">
                            Payment Pending
                          </option>

                          <option value="Paid">
                            Paid
                          </option>

                          <option value="Failed">
                            Failed
                          </option>

                          <option value="Refunded">
                            Refunded
                          </option>

                        </select>

                      </div>

                    )}

                    <div className="admin-order-status">

                      <div>

                        <p className="admin-order-label">
                          REQUEST STATUS
                        </p>

                        <strong>

                          {order.status ||
                            "New Request"}

                        </strong>

                      </div>

                      <select
                        value={
                          order.status ||
                          "New Request"
                        }
                        onChange={(e) =>
                          handleCustomOrderStatus(
                            order.id,
                            e.target.value
                          )
                        }
                      >

                        {customOrderSteps.map(
                          (status) => (

                            <option
                              key={status}
                              value={status}
                            >
                              {status}
                            </option>

                          )
                        )}

                      </select>

                    </div>

                    <div className="admin-order-actions">

                      <button
                        className="admin-delete-btn"
                        onClick={() =>
                          handleDeleteCustomOrder(
                            order.id
                          )
                        }
                      >
                        🗑️ Delete Request
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

      ) : activeSection === "sales" ? (

        <section className="admin-sales-section">
          <div className="admin-products-header">
            <div>
              <p className="section-small">BUSINESS OVERVIEW</p>
              <h2>Sales & Revenue</h2>
            </div>
            <span className="product-count">{orders.length} Orders</span>
          </div>

          <div className="admin-sales-grid">
            <div className="admin-sales-card">
              <span>💰</span>
              <p>Total Sales</p>
              <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
            </div>
            <div className="admin-sales-card">
              <span>📦</span>
              <p>Total Orders</p>
              <h2>{totalOrders}</h2>
            </div>
            <div className="admin-sales-card">
              <span>✅</span>
              <p>Delivered</p>
              <h2>{deliveredOrders}</h2>
            </div>
            <div className="admin-sales-card">
              <span>⏳</span>
              <p>Payment Pending</p>
              <h2>{orders.filter((order) => (order.paymentStatus || "Pending") !== "Paid").length}</h2>
            </div>
          </div>

          <div className="admin-sales-list">
            <div className="admin-sales-list-header">
              <h3>Recent Orders</h3>
              <button type="button" onClick={() => setActiveSection("orders")}>View Orders →</button>
            </div>

            {orders.length === 0 ? (
              <div className="admin-empty">
                <div>💰</div>
                <h3>No Sales Yet</h3>
                <p>Sales will appear here after customers place orders.</p>
              </div>
            ) : (
              orders.slice(0, 10).map((order) => (
                <div className="admin-sale-row" key={order.orderId}>
                  <div>
                    <strong>{order.orderId}</strong>
                    <small>{order.customer?.name || order.userEmail || "Customer"}</small>
                  </div>
                  <span>₹{Number(order.total || 0).toLocaleString("en-IN")}</span>
                  <em>{order.paymentStatus || "Pending"}</em>
                </div>
              ))
            )}
          </div>
        </section>

      ) : activeSection === "track" ? (

        <section className="admin-orders-section">
          <div className="admin-products-header">
            <div>
              <p className="section-small">DELIVERY MANAGEMENT</p>
              <h2>Track Orders</h2>
            </div>
            <span className="product-count">{orders.length} Orders</span>
          </div>

          {orders.length === 0 ? (
            <div className="admin-empty">
              <div>🚚</div>
              <h3>No Orders to Track</h3>
              <p>Customer orders will appear here.</p>
            </div>
          ) : (
            <div className="admin-track-list">
              {orders.map((order) => {
                const currentStatus = order.status || "Order Placed";
                const currentIndex = Math.max(0, trackingSteps.indexOf(currentStatus));

                return (
                  <div className="admin-track-card" key={order.orderId}>
                    <div className="admin-track-top">
                      <div>
                        <p className="admin-order-label">ORDER ID</p>
                        <h3>{order.orderId}</h3>
                        <p>{order.customer?.name || order.userEmail || "Customer"}</p>
                      </div>
                      <select
                        value={currentStatus}
                        onChange={(e) => handleOrderStatus(order.orderId, e.target.value)}
                      >
                        {trackingSteps.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-track-steps">
                      {trackingSteps.filter((step) => step !== "Cancelled").map((step, index) => (
                        <div className={`admin-track-step ${index <= currentIndex && currentStatus !== "Cancelled" ? "done" : ""}`} key={step}>
                          <span>{index <= currentIndex && currentStatus !== "Cancelled" ? "✓" : index + 1}</span>
                          <small>{step}</small>
                        </div>
                      ))}
                    </div>

                    <div className="admin-track-bottom">
                      <span>Payment: <strong>{order.paymentStatus || "Pending"}</strong></span>
                      <span>Total: <strong>₹{Number(order.total || 0).toLocaleString("en-IN")}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      ) : (

        <>

          {!showForm && (

            <div className="admin-add-area">

              <button
                className="admin-add-btn"
                onClick={() => {

                  setProduct(
                    emptyProduct
                  );

                  setImagePreview(
                    ""
                  );

                  setEditingId(
                    null
                  );

                  setShowForm(
                    true
                  );

                }}
              >
                ＋ Add New Product
              </button>

            </div>

          )}

          {showForm && (

            <section className="admin-form-section">

              <div className="admin-form-header">

                <div>

                  <p className="section-small">

                    {editingId
                      ? "EDIT PRODUCT"
                      : "NEW PRODUCT"}

                  </p>

                  <h2>

                    {editingId
                      ? "Edit Product"
                      : "Add Product"}

                  </h2>

                </div>

                <button
                  className="admin-close-btn"
                  onClick={
                    resetForm
                  }
                >
                  ×
                </button>

              </div>

              <form
                className="admin-product-form"
                onSubmit={
                  handleSaveProduct
                }
              >

                <div className="admin-field">

                  <label>
                    Product Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Resin Shubh Labh"
                    value={
                      product.name
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

                <div className="admin-field">

                  <label>
                    Category *
                  </label>

                  <select
                    name="category"
                    value={
                      product.category
                    }
                    onChange={
                      handleChange
                    }
                  >

                    <option value="">
                      Select Category
                    </option>

                    <option value="Keychains">
                      Resin Keychains
                    </option>

                    <option value="Frames">
                      Resin Frames
                    </option>

                    <option value="Clocks">
                      Resin Clocks
                    </option>

                    <option value="Coasters">
                      Resin Coasters
                    </option>

                    <option value="Pooja">
                      Pooja & Festive
                    </option>

                    <option value="Shubh Labh">
                      Shubh Labh
                    </option>

                    <option value="Tealight Holders">
                      Tealight Holders
                    </option>

                    <option value="Gifts">
                      Customized Gifts
                    </option>

                    <option value="Varmala">
                      Varmala Preservation
                    </option>

                    <option value="Home Decor">
                      Home Decor
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>

                <div className="admin-field">

                  <label>
                    Price *
                  </label>

                  <input
                    type="number"
                    name="price"
                    placeholder="₹ Price"
                    value={
                      product.price
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

                <div className="admin-field">

                  <label>
                    Sizes
                  </label>

                  <input
                    type="text"
                    name="sizes"
                    placeholder="3 inch, 4 inch, 5 inch"
                    value={
                      product.sizes
                    }
                    onChange={
                      handleChange
                    }
                  />

                  <small>
                    Separate multiple sizes with commas.
                  </small>

                </div>

                <div className="admin-field">

                  <label>
                    Available Colors
                  </label>

                  <input
                    type="text"
                    name="colors"
                    placeholder="Pink, White, Blue"
                    value={
                      product.colors
                    }
                    onChange={
                      handleChange
                    }
                  />

                  <small>
                    Separate multiple colors with commas.
                  </small>

                </div>

                <div className="admin-field">

                  <label>
                    Stock
                  </label>

                  <input
                    type="number"
                    name="stock"
                    placeholder="Available quantity"
                    value={
                      product.stock
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

                <div className="admin-field full">

                  <label>
                    Description *
                  </label>

                  <textarea
                    name="description"
                    rows="5"
                    placeholder="Write product description..."
                    value={
                      product.description
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

                <label className="admin-checkbox">

                  <input
                    type="checkbox"
                    name="bestseller"
                    checked={
                      product.bestseller
                    }
                    onChange={
                      handleChange
                    }
                  />

                  <span>
                    Mark as Bestseller 🔥
                  </span>

                </label>

                <div className="admin-image-box">

                  <div className="admin-image-icon">
                    📸
                  </div>

                  <h3>
                    Product Image
                  </h3>

                  <p>
                    Select an image from your computer.
                  </p>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={
                      handleImageChange
                    }
                  />

                  {imagePreview && (

                    <div className="admin-image-preview">

                      <img
                        src={
                          imagePreview
                        }
                        alt="Product Preview"
                      />

                    </div>

                  )}

                </div>

                <div className="admin-form-buttons">

                  <button
                    type="button"
                    className="admin-cancel-btn"
                    onClick={
                      resetForm
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-save-btn"
                  >

                    {editingId
                      ? "✓ Save Changes"
                      : "＋ Save Product"}

                  </button>

                </div>

              </form>

            </section>

          )}

          {!showForm && (

            <section className="admin-products-section">

              <div className="admin-products-header">

                <div>

                  <p className="section-small">
                    YOUR COLLECTION
                  </p>

                  <h2>
                    Added Products
                  </h2>

                </div>

                <span className="product-count">

                  {products.length} Products

                </span>

              </div>

              {products.length === 0 ? (

                <div className="admin-empty">

                  <div>
                    📦
                  </div>

                  <h3>
                    No Products Yet
                  </h3>

                  <p>
                    Add your first resin product.
                  </p>

                </div>

              ) : (

                <div className="admin-product-grid">

                  {products.map(
                    (item) => (

                      <div
                        className="admin-product-card"
                        key={
                          item.id
                        }
                      >

                        <div className="admin-product-image">

                          {item.bestseller && (

                            <span className="admin-product-badge">
                              Bestseller
                            </span>

                          )}

                          <img
                            src={
                              item.image ||
                              "https://via.placeholder.com/400x400?text=Product"
                            }
                            alt={
                              item.name
                            }
                          />

                        </div>

                        <div className="admin-product-info">

                          <p className="admin-product-category">
                            {item.category}
                          </p>

                          <h3>
                            {item.name}
                          </h3>

                          <strong className="admin-product-price">

                            ₹
                            {Number(
                              item.price
                            ).toLocaleString(
                              "en-IN"
                            )}

                          </strong>

                          {item.sizes
                            ?.length > 0 && (

                            <p>

                              <b>
                                Sizes:
                              </b>{" "}

                              {item.sizes.join(
                                ", "
                              )}

                            </p>

                          )}

                          {item.colors
                            ?.length > 0 && (

                            <p>

                              <b>
                                Colors:
                              </b>{" "}

                              {item.colors.join(
                                ", "
                              )}

                            </p>

                          )}

                          <div className="admin-product-actions">

                            <button
                              className="admin-edit-btn"
                              onClick={() =>
                                handleEdit(
                                  item
                                )
                              }
                            >
                              ✏️ Edit
                            </button>

                            <button
                              className="admin-delete-btn"
                              onClick={() =>
                                handleDelete(
                                  item.id
                                )
                              }
                            >
                              🗑️ Delete
                            </button>

                          </div>

                        </div>

                      </div>

                    )
                  )}

                </div>

              )}

            </section>

          )}

        </>

      )}

      {successPopup.show && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
          onClick={() =>
            setSuccessPopup({
              show: false,
              message: "",
            })
          }
        >
          <div
            style={{
              width: "min(360px, 100%)",
              background: "#fff",
              borderRadius: "18px",
              padding: "28px 24px",
              textAlign: "center",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.22)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: "58px",
                height: "58px",
                margin: "0 auto 14px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#eaf8ef",
                fontSize: "30px",
              }}
            >
              ✓
            </div>

            <h3
              style={{
                margin: "0 0 8px",
                fontSize: "21px",
              }}
            >
              Success!
            </h3>

            <p
              style={{
                margin: 0,
                color: "#666",
                fontSize: "15px",
                lineHeight: "1.5",
              }}
            >
              {successPopup.message}
            </p>

            <button
              type="button"
              onClick={() =>
                setSuccessPopup({
                  show: false,
                  message: "",
                })
              }
              style={{
                marginTop: "20px",
                border: "none",
                borderRadius: "10px",
                padding: "10px 24px",
                cursor: "pointer",
                background: "#111",
                color: "#fff",
                fontSize: "14px",
                fontWeight: "600",
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Admin;