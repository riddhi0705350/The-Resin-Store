import "../index.css";
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";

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
      localStorage.getItem(
        "resin-notifications"
      ) || "[]"
    );

    setNotifications(savedNotifications);
  }, []);

  const unreadNotifications =
    notifications.filter(
      (notification) => !notification.read
    ).length;

  const handleNotificationClick = () => {
    setShowNotifications(
      !showNotifications
    );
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

    setNotifications(
      updatedNotifications
    );
  };

  // ================= LOGIN CHECK =================

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  if (currentUser.role !== "admin") {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  // ================= ADMIN LOGOUT =================

  const handleAdminLogout = () => {
    localStorage.removeItem(
      "resin-current-user"
    );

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

    sizePricing: {},

    colors: "",
    description: "",
    stock: "",
    bestseller: false,
  };

  // ================= PRODUCT STATES =================

  const [showForm, setShowForm] =
    useState(false);

  const [successPopup, setSuccessPopup] =
    useState({
      show: false,
      message: "",
    });

  const showSuccessPopup = (
    message
  ) => {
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

  // ================= ORDER STATUS =================

  const trackingSteps = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  const customOrderSteps = [
    "New Request",
    "Contacted",
    "Designing",
    "In Progress",
    "Completed",
    "Cancelled",
  ];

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

  const handleImageChange = (
    e
  ) => {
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

  // ================= SIZE PRICING =================

  const updateSizePrice = (
    size,
    value
  ) => {
    setProduct({
      ...product,

      sizePricing: {
        ...product.sizePricing,

        [size]: {
          ...product.sizePricing?.[
            size
          ],

          price: value,

          bulkRates: {
            ...product.sizePricing?.[
              size
            ]?.bulkRates,
          },
        },
      },
    });
  };

  const updateSizeBulkRate = (
    size,
    quantity,
    value
  ) => {
    setProduct({
      ...product,

      sizePricing: {
        ...product.sizePricing,

        [size]: {
          ...product.sizePricing?.[
            size
          ],

          price:
            product.sizePricing?.[
              size
            ]?.price || "",

          bulkRates: {
            ...product.sizePricing?.[
              size
            ]?.bulkRates,

            [quantity]: value,
          },
        },
      },
    });
  };

  // ================= SAVE PRODUCT =================

  const handleSaveProduct = (
    e
  ) => {
    e.preventDefault();

    if (
      !product.name ||
      !product.category ||
      !product.description
    ) {
      alert(
        "Please fill Product Name, Category and Description."
      );

      return;
    }

    const selectedSizes =
      product.sizes
        .split(",")
        .map(
          (size) =>
            size.trim()
        )
        .filter(Boolean);

    if (
      selectedSizes.length === 0 &&
      !product.price
    ) {
      alert(
        "Please enter a price or select a size and add size-wise pricing."
      );

      return;
    }

    if (
      selectedSizes.length > 0
    ) {
      const missingPrice =
        selectedSizes.some(
          (size) =>
            !product.sizePricing?.[
              size
            ]?.price
        );

      if (missingPrice) {
        alert(
          "Please enter price for every selected size."
        );

        return;
      }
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

    // ================= FORMAT SIZE PRICING =================

    const formattedSizePricing =
      {};

    selectedSizes.forEach(
      (size) => {
        const pricing =
          product.sizePricing?.[
            size
          ] || {};

        formattedSizePricing[
          size
        ] = {
          price:
            Number(
              pricing.price
            ) || 0,

          bulkRates: {
            10:
              Number(
                pricing.bulkRates?.[
                  10
                ]
              ) || 0,

            50:
              Number(
                pricing.bulkRates?.[
                  50
                ]
              ) || 0,

            100:
              Number(
                pricing.bulkRates?.[
                  100
                ]
              ) || 0,

            200:
              Number(
                pricing.bulkRates?.[
                  200
                ]
              ) || 0,
          },
        };
      }
    );

    // ================= DEFAULT PRICE =================

    let defaultPrice =
      Number(product.price) || 0;

    if (
      selectedSizes.length > 0
    ) {
      defaultPrice =
        Number(
          formattedSizePricing[
            selectedSizes[0]
          ]?.price
        ) || 0;
    }

    const formattedProduct = {
      ...product,

      id:
        editingId ||
        Date.now(),

      price:
        defaultPrice,

      sizePricing:
        formattedSizePricing,

      sizes:
        selectedSizes,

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
      JSON.stringify(
        updatedProducts
      )
    );

    setProducts(
      updatedProducts
    );

    resetForm();
  };

  // ================= EDIT PRODUCT =================

  const handleEdit = (
    item
  ) => {
    const itemSizes =
      Array.isArray(
        item.sizes
      )
        ? item.sizes
        : [];

    let convertedSizePricing =
      item.sizePricing || {};

    // Old products compatibility
    if (
      Object.keys(
        convertedSizePricing
      ).length === 0 &&
      itemSizes.length > 0
    ) {
      itemSizes.forEach(
        (size) => {
          convertedSizePricing[
            size
          ] = {
            price:
              item.price || "",

            bulkRates:
              item.bulkRates || {
                10: "",
                50: "",
                100: "",
                200: "",
              },
          };
        }
      );
    }

    setProduct({
      name:
        item.name || "",

      category:
        item.category || "",

      price:
        item.price || "",

      sizes:
        itemSizes.join(", "),

      sizePricing:
        convertedSizePricing,

      colors:
        Array.isArray(
          item.colors
        )
          ? item.colors.join(
              ", "
            )
          : item.colors || "",

      description:
        item.description || "",

      stock:
        item.stock || "",

      bestseller:
        item.bestseller || false,
    });

    setImagePreview(
      item.image || ""
    );

    setEditingId(
      item.id
    );

    setShowForm(
      true
    );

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

    if (!confirmDelete) return;

    const updatedProducts =
      products.filter(
        (item) =>
          item.id !== id
      );

    localStorage.setItem(
      "resin-products",
      JSON.stringify(
        updatedProducts
      )
    );

    setProducts(
      updatedProducts
    );

    alert(
      "Product deleted successfully."
    );
  };

  // ================= RESET FORM =================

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

  // ================= NORMAL ORDER STATUS =================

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
      JSON.stringify(
        updatedOrders
      )
    );

    setOrders(
      updatedOrders
    );
  };

  // ================= PAYMENT STATUS =================

  const handlePaymentStatus = (
    orderId,
    newPaymentStatus
  ) => {
    const updatedOrders =
      orders.map(
        (order) =>
          order.orderId ===
          orderId
            ? {
                ...order,
                paymentStatus:
                  newPaymentStatus,
              }
            : order
      );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(
        updatedOrders
      )
    );

    setOrders(
      updatedOrders
    );
  };

  // ================= CUSTOM ORDER STATUS =================

  const handleCustomOrderStatus = (
    orderId,
    newStatus
  ) => {
    const updatedCustomOrders =
      customOrders.map(
        (order) =>
          order.id === orderId
            ? {
                ...order,
                status:
                  newStatus,
              }
            : order
      );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(
        updatedCustomOrders
      )
    );

    setCustomOrders(
      updatedCustomOrders
    );
  };

  // ================= CUSTOM PRICE =================

  const handleCustomOrderPrice = (
    orderId,
    price
  ) => {
    if (
      !price ||
      Number(price) <= 0
    ) {
      alert(
        "Please enter a valid final price."
      );

      return;
    }

    const updatedCustomOrders =
      customOrders.map(
        (order) =>
          order.id === orderId
            ? {
                ...order,

                price:
                  Number(price),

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
      JSON.stringify(
        updatedCustomOrders
      )
    );

    setCustomOrders(
      updatedCustomOrders
    );

    alert(
      "Final price added successfully!"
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

    if (!confirmDelete) return;

    const updatedOrders =
      orders.filter(
        (order) =>
          order.orderId !==
          orderId
      );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(
        updatedOrders
      )
    );

    setOrders(
      updatedOrders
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

    if (!confirmDelete) return;

    const updatedCustomOrders =
      customOrders.filter(
        (order) =>
          order.id !== orderId
      );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(
        updatedCustomOrders
      )
    );

    setCustomOrders(
      updatedCustomOrders
    );
  };

  // ================= DASHBOARD =================

  const totalProducts =
    products.length;

  const totalOrders =
    orders.length;

  const pendingOrders =
    orders.filter(
      (order) =>
        !order.status ||
        order.status ===
          "Order Placed" ||
        order.status ===
          "Processing"
    ).length;

  const deliveredOrders =
    orders.filter(
      (order) =>
        order.status ===
        "Delivered"
    ).length;

  const totalSales =
    orders
      .filter(
        (order) =>
          order.status !==
          "Cancelled"
      )
      .reduce(
        (total, order) =>
          total +
          Number(
            order.total || 0
          ),
        0
      );

  const availableSizes = [
    "2 inch",
    "3 inch",
    "4 inch",
    "5 inch",
    "6 inch",
    "8 inch",
    "10 inch",
    "12 inch",
  ];

  const selectedSizes =
    product.sizes
      .split(",")
      .map(
        (size) =>
          size.trim()
      )
      .filter(Boolean);

  return (
    <div className="admin-page">

      <nav className="navbar">

        <Link
          to="/"
          className="logo"
        >
          The Resin Store
        </Link>

        <div className="nav-links">

          <Link to="/">
            Home
          </Link>

          <Link to="/shop">
            Shop
          </Link>

          <Link to="/orders">
            My Orders
          </Link>

          <Link to="/profile">
            👤 My Account
          </Link>

        </div>

        <div className="admin-notification-wrapper">

          <button
            className="admin-notification-btn"
            onClick={
              handleNotificationClick
            }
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

                  <h3>
                    Notifications
                  </h3>

                  <p>
                    {unreadNotifications > 0
                      ? `${unreadNotifications} unread notification${
                          unreadNotifications > 1
                            ? "s"
                            : ""
                        }`
                      : "No unread notifications"}
                  </p>

                </div>

                {notifications.length > 0 && (

                  <button
                    className="mark-read-btn"
                    onClick={
                      markAllNotificationsRead
                    }
                  >
                    Mark all read
                  </button>

                )}

              </div>

              <div className="admin-notification-list">

                {notifications.length === 0 ? (

                  <div className="admin-no-notifications">
                    <div>
                      🔔
                    </div>

                    <p>
                      No notifications yet
                    </p>
                  </div>

                ) : (

                  notifications.map(
                    (notification) => (

                      <div
                        className={`admin-notification-item ${
                          notification.read
                            ? ""
                            : "unread"
                        }`}
                        key={
                          notification.id
                        }
                      >

                        <div className="notification-icon">
                          📦
                        </div>

                        <div className="notification-content">

                          <strong>
                            {notification.title}
                          </strong>

                          <p>
                            {notification.message}
                          </p>

                          <small>
                            {notification.date}
                            {" • "}
                            {notification.time}
                          </small>

                        </div>

                      </div>

                    )
                  )

                )}

              </div>

            </div>

          )}

        </div>

        <button
          className="admin-logout-btn"
          onClick={
            handleAdminLogout
          }
        >
          🚪 Admin Logout
        </button>

      </nav>

      <section className="admin-header">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Product Manager
        </h1>

        <p>
          Add, edit products and manage customer orders.
        </p>

      </section>

      <div className="admin-dashboard">

        <div className="admin-stat-card">
          <span className="admin-stat-icon">
            🛍️
          </span>

          <div>
            <p>Total Products</p>
            <h2>{totalProducts}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">
            📦
          </span>

          <div>
            <p>Total Orders</p>
            <h2>{totalOrders}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">
            ⏳
          </span>

          <div>
            <p>Pending Orders</p>
            <h2>{pendingOrders}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">
            🚚
          </span>

          <div>
            <p>Delivered Orders</p>
            <h2>{deliveredOrders}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">
            💰
          </span>

          <div>
            <p>Total Sales</p>

            <h2>
              ₹
              {totalSales.toLocaleString(
                "en-IN"
              )}
            </h2>
          </div>
        </div>

      </div>

      <div className="admin-tabs">

        <button
          className={
            !showOrders &&
            !showCustomOrders
              ? "active"
              : ""
          }
          onClick={() => {
            setShowOrders(false);
            setShowCustomOrders(false);
          }}
        >
          🛍️ Products
        </button>

        <button
          className={
            showOrders
              ? "active"
              : ""
          }
          onClick={() => {
            setShowOrders(true);
            setShowCustomOrders(false);
          }}
        >
          📦 Orders

          {orders.length > 0 && (
            <span className="admin-order-count">
              {orders.length}
            </span>
          )}

        </button>

        <button
          className={
            showCustomOrders
              ? "active"
              : ""
          }
          onClick={() => {
            setShowOrders(false);
            setShowCustomOrders(true);
          }}
        >
          ✨ Custom Orders

          {customOrders.length > 0 && (
            <span className="admin-order-count">
              {customOrders.length}
            </span>
          )}

        </button>

      </div>

      {!showOrders &&
        !showCustomOrders &&
        !showForm && (

          <div className="admin-add-area">

            <button
              className="admin-add-btn"
              onClick={() => {

                setProduct(
                  emptyProduct
                );

                setImagePreview("");

                setEditingId(null);

                setShowForm(true);

              }}
            >
              ＋ Add New Product
            </button>

          </div>

        )}

      {!showOrders &&
        !showCustomOrders &&
        showForm && (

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
                  Default Price
                </label>

                <input
                  type="number"
                  name="price"
                  placeholder="Only for products without sizes"
                  value={
                    product.price
                  }
                  onChange={
                    handleChange
                  }
                />

              </div>

              {/* ================= SIZES ================= */}

              <div className="admin-field full">

                <label>
                  Available Sizes
                </label>

                <div className="admin-size-options">

                  {availableSizes.map(
                    (size) => (

                      <button
                        type="button"
                        key={size}
                        className={
                          selectedSizes.includes(
                            size
                          )
                            ? "admin-size-btn selected"
                            : "admin-size-btn"
                        }
                        onClick={() => {

                          let updatedSizes;

                          if (
                            selectedSizes.includes(
                              size
                            )
                          ) {

                            updatedSizes =
                              selectedSizes.filter(
                                (item) =>
                                  item !==
                                  size
                              );

                          } else {

                            updatedSizes = [
                              ...selectedSizes,
                              size,
                            ];

                          }

                          const updatedSizePricing =
                            {
                              ...product.sizePricing,
                            };

                          if (
                            !updatedSizes.includes(
                              size
                            )
                          ) {

                            delete updatedSizePricing[
                              size
                            ];

                          } else {

                            updatedSizePricing[
                              size
                            ] = {
                              price:
                                product.sizePricing?.[
                                  size
                                ]?.price || "",

                              bulkRates: {
                                10:
                                  product.sizePricing?.[
                                    size
                                  ]?.bulkRates?.[
                                    10
                                  ] || "",

                                50:
                                  product.sizePricing?.[
                                    size
                                  ]?.bulkRates?.[
                                    50
                                  ] || "",

                                100:
                                  product.sizePricing?.[
                                    size
                                  ]?.bulkRates?.[
                                    100
                                  ] || "",

                                200:
                                  product.sizePricing?.[
                                    size
                                  ]?.bulkRates?.[
                                    200
                                  ] || "",
                              },
                            };

                          }

                          setProduct({
                            ...product,

                            sizes:
                              updatedSizes.join(
                                ", "
                              ),

                            sizePricing:
                              updatedSizePricing,
                          });

                        }}
                      >
                        {size}
                      </button>

                    )
                  )}

                </div>

                <small>
                  Select sizes. Each size will have its own price and bulk rates.
                </small>

              </div>

              {/* ================= SIZE WISE PRICING ================= */}

              {selectedSizes.length > 0 && (

                <div className="admin-field full">

                  <label>
                    Size-wise Pricing *
                  </label>

                  <div className="size-pricing-container">

                    {selectedSizes.map(
                      (size) => (

                        <div
                          className="size-pricing-card"
                          key={size}
                        >

                          <h3>
                            {size}
                          </h3>

                          <div className="size-main-price">

                            <label>
                              Normal Price *
                            </label>

                            <input
                              type="number"
                              placeholder="Price"
                              value={
                                product
                                  .sizePricing?.[
                                    size
                                  ]?.price ||
                                ""
                              }
                              onChange={(e) =>
                                updateSizePrice(
                                  size,
                                  e.target
                                    .value
                                )
                              }
                            />

                          </div>

                          <h4>
                            Bulk Price Per Piece
                          </h4>

                          <div className="bulk-price-inputs">

                            <div>

                              <label>
                                10 Pieces
                              </label>

                              <input
                                type="number"
                                placeholder="₹ per piece"
                                value={
                                  product
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      10
                                    ] || ""
                                }
                                onChange={(e) =>
                                  updateSizeBulkRate(
                                    size,
                                    10,
                                    e.target
                                      .value
                                  )
                                }
                              />

                            </div>

                            <div>

                              <label>
                                50 Pieces
                              </label>

                              <input
                                type="number"
                                placeholder="₹ per piece"
                                value={
                                  product
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      50
                                    ] || ""
                                }
                                onChange={(e) =>
                                  updateSizeBulkRate(
                                    size,
                                    50,
                                    e.target
                                      .value
                                  )
                                }
                              />

                            </div>

                            <div>

                              <label>
                                100 Pieces
                              </label>

                              <input
                                type="number"
                                placeholder="₹ per piece"
                                value={
                                  product
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      100
                                    ] || ""
                                }
                                onChange={(e) =>
                                  updateSizeBulkRate(
                                    size,
                                    100,
                                    e.target
                                      .value
                                  )
                                }
                              />

                            </div>

                            <div>

                              <label>
                                200 Pieces
                              </label>

                              <input
                                type="number"
                                placeholder="₹ per piece"
                                value={
                                  product
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      200
                                    ] || ""
                                }
                                onChange={(e) =>
                                  updateSizeBulkRate(
                                    size,
                                    200,
                                    e.target
                                      .value
                                  )
                                }
                              />

                            </div>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                </div>

              )}

              {/* ================= COLORS ================= */}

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

      {/* ================= PRODUCT LIST ================= */}

      {!showOrders &&
        !showCustomOrders &&
        !showForm && (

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
                            item.image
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
                            item.price || 0
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                        {item.sizes?.length >
                          0 && (

                          <div className="admin-size-price-list">

                            <h4>
                              Size Pricing
                            </h4>

                            {item.sizes.map(
                              (size) => (

                                <div
                                  key={size}
                                >

                                  <strong>
                                    {size}
                                  </strong>

                                  <p>
                                    Price: ₹
                                    {
                                      item
                                        .sizePricing?.[
                                          size
                                        ]?.price ||
                                      item.price
                                    }
                                  </p>

                                  {item
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      10
                                    ] > 0 && (
                                    <p>
                                      10 pcs: ₹
                                      {
                                        item
                                          .sizePricing?.[
                                            size
                                          ]
                                          ?.bulkRates?.[
                                            10
                                          ]
                                      }
                                      /pc
                                    </p>
                                  )}

                                  {item
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      50
                                    ] > 0 && (
                                    <p>
                                      50 pcs: ₹
                                      {
                                        item
                                          .sizePricing?.[
                                            size
                                          ]
                                          ?.bulkRates?.[
                                            50
                                          ]
                                      }
                                      /pc
                                    </p>
                                  )}

                                  {item
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      100
                                    ] > 0 && (
                                    <p>
                                      100 pcs: ₹
                                      {
                                        item
                                          .sizePricing?.[
                                            size
                                          ]
                                          ?.bulkRates?.[
                                            100
                                          ]
                                      }
                                      /pc
                                    </p>
                                  )}

                                  {item
                                    .sizePricing?.[
                                      size
                                    ]?.bulkRates?.[
                                      200
                                    ] > 0 && (
                                    <p>
                                      200 pcs: ₹
                                      {
                                        item
                                          .sizePricing?.[
                                            size
                                          ]
                                          ?.bulkRates?.[
                                            200
                                          ]
                                      }
                                      /pc
                                    </p>
                                  )}

                                </div>

                              )
                            )}

                          </div>

                        )}

                        {item.colors?.length >
                          0 && (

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

      {/* ================= NORMAL ORDERS ================= */}

      {showOrders && (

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
                    key={
                      order.orderId
                    }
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

                    </div>

                    <div className="admin-order-customer">

                      <h4>
                        👤 Customer Details
                      </h4>

                      <p>
                        <strong>
                          Name:
                        </strong>{" "}
                        {order.customer?.name ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          Email:
                        </strong>{" "}
                        {order.userEmail ||
                          "N/A"}
                      </p>

                      <p>
                        <strong>
                          Mobile:
                        </strong>{" "}
                        {order.customer?.mobile ||
                          "N/A"}
                      </p>

                    </div>

                    <div className="admin-order-products">

                      <h4>
                        🛍️ Products
                      </h4>

                      {order.items?.map(
                        (
                          item,
                          index
                        ) => (

                          <div
                            className="admin-order-product"
                            key={`${item.id}-${index}`}
                          >

                            <img
                              src={
                                item.image
                              }
                              alt={
                                item.name
                              }
                            />

                            <div>

                              <strong>
                                {item.name}
                              </strong>

                              {item.selectedSize && (

                                <p>
                                  Size:{" "}
                                  {
                                    item.selectedSize
                                  }
                                </p>

                              )}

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

                            </div>

                          </div>

                        )
                      )}

                    </div>

                    <div className="admin-order-summary">

                      <div>

                        <span>
                          Total
                        </span>

                        <strong>
                          ₹
                          {Number(
                            order.total || 0
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                      </div>

                    </div>

                    <div className="admin-order-status">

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
                          Payment Pending
                        </option>

                        <option value="Paid">
                          Paid
                        </option>

                        <option value="Failed">
                          Failed
                        </option>

                      </select>

                    </div>

                    <div className="admin-order-status">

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
                          (
                            status
                          ) => (

                            <option
                              key={
                                status
                              }
                              value={
                                status
                              }
                            >
                              {status}
                            </option>

                          )
                        )}

                      </select>

                    </div>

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

                )
              )}

            </div>

          )}

        </section>

      )}

      {/* ================= CUSTOM ORDERS ================= */}

      {showCustomOrders && (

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

            </div>

          ) : (

            <div className="admin-orders-list">

              {customOrders.map(
                (order) => (

                  <div
                    className="admin-order-card"
                    key={
                      order.id
                    }
                  >

                    <h3>
                      Custom Order #{order.id}
                    </h3>

                    <p>
                      <strong>
                        Customer:
                      </strong>{" "}
                      {
                        order.customerName
                      }
                    </p>

                    <p>
                      <strong>
                        Product:
                      </strong>{" "}
                      {
                        order.productType
                      }
                    </p>

                    <div className="admin-custom-price-input">

                      <input
                        type="number"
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

                          if (
                            !priceInput
                          ) {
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
                        (
                          status
                        ) => (

                          <option
                            key={
                              status
                            }
                            value={
                              status
                            }
                          >
                            {status}
                          </option>

                        )
                      )}

                    </select>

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

                )
              )}

            </div>

          )}

        </section>

      )}

      {/* ================= SUCCESS POPUP ================= */}

      {successPopup.show && (

        <div
          className="success-popup-overlay"
          onClick={() =>
            setSuccessPopup({
              show: false,
              message: "",
            })
          }
        >

          <div
            className="success-popup"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="success-popup-icon">
              ✓
            </div>

            <h3>
              Success!
            </h3>

            <p>
              {
                successPopup.message
              }
            </p>

            <button
              type="button"
              onClick={() =>
                setSuccessPopup({
                  show: false,
                  message: "",
                })
              }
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