import "../index.css";
import { useEffect, useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";

const API_URL = "http://localhost:8000/api/state";

const EMPTY_PRODUCT = {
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

const AVAILABLE_SIZES = [
  "2 inch",
  "3 inch",
  "4 inch",
  "5 inch",
  "6 inch",
  "8 inch",
  "10 inch",
  "12 inch",
];

const TRACKING_STEPS = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const CUSTOM_ORDER_STEPS = [
  "New Request",
  "Contacted",
  "Designing",
  "In Progress",
  "Completed",
  "Cancelled",
];

function safeJSON(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);

    if (!value) {
      return fallback;
    }

    const parsed = JSON.parse(value);

    return parsed;
  } catch {
    return fallback;
  }
}

function Admin() {
  const navigate = useNavigate();

  // =====================================================
  // ALL STATES FIRST
  // IMPORTANT: DON'T PUT HOOKS AFTER LOGIN RETURN
  // =====================================================

  const [currentUser, setCurrentUser] = useState(() =>
    safeJSON("resin-current-user", null)
  );

  const [notifications, setNotifications] = useState(() =>
    safeJSON("resin-notifications", [])
  );

  const [showNotifications, setShowNotifications] = useState(false);

  const [products, setProducts] = useState(() =>
    safeJSON("resin-products", [])
  );

  const [orders, setOrders] = useState(() =>
    safeJSON("resin-orders", [])
  );

  const [customOrders, setCustomOrders] = useState(() =>
    safeJSON("resin-custom-orders", [])
  );

  const [showForm, setShowForm] = useState(false);

  const [showOrders, setShowOrders] = useState(false);

  const [showCustomOrders, setShowCustomOrders] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [product, setProduct] = useState(EMPTY_PRODUCT);

  const [imagePreview, setImagePreview] = useState("");

  const [successPopup, setSuccessPopup] = useState({
    show: false,
    message: "",
  });

  const [savingProduct, setSavingProduct] = useState(false);

  const [backendStatus, setBackendStatus] = useState("checking");

  // =====================================================
  // LOAD BACKEND PRODUCTS
  // =====================================================

  useEffect(() => {
    const loadBackendProducts = async () => {
      try {
        setBackendStatus("checking");

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        const backendProducts = Array.isArray(
          data?.["resin-products"]
        )
          ? data["resin-products"]
          : [];

        // If backend is empty but localStorage has products,
        // restore the local products to the backend instead of deleting them.
        const localProducts = safeJSON("resin-products", []);

        if (
          backendProducts.length === 0 &&
          Array.isArray(localProducts) &&
          localProducts.length > 0
        ) {
          console.log(
            "Backend is empty. Restoring local products to backend:",
            localProducts
          );

          const saveResponse = await fetch(API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              "resin-products": localProducts,
            }),
          });

          if (!saveResponse.ok) {
            throw new Error(
              `Backend restore error: ${saveResponse.status}`
            );
          }

          const savedData = await saveResponse.json();

          const restoredProducts = Array.isArray(
            savedData?.["resin-products"]
          )
            ? savedData["resin-products"]
            : localProducts;

          setProducts(restoredProducts);

          localStorage.setItem(
            "resin-products",
            JSON.stringify(restoredProducts)
          );

          setBackendStatus("connected");

          console.log(
            "Local products restored to backend:",
            restoredProducts
          );

          return;
        }

        // If backend already has products, use backend as the source of truth.
        setProducts(backendProducts);

        localStorage.setItem(
          "resin-products",
          JSON.stringify(backendProducts)
        );

        setBackendStatus("connected");

        console.log(
          "Backend products loaded:",
          backendProducts
        );

      } catch (error) {
        console.error(
          "BACKEND LOAD ERROR:",
          error
        );

        setBackendStatus("error");
      }
    };

    loadBackendProducts();
  }, []);

  // =====================================================
  // REFRESH CURRENT USER
  // =====================================================

  useEffect(() => {
    const refreshUser = () => {
      setCurrentUser(
        safeJSON("resin-current-user", null)
      );
    };

    window.addEventListener(
      "storage",
      refreshUser
    );

    return () => {
      window.removeEventListener(
        "storage",
        refreshUser
      );
    };
  }, []);

  // =====================================================
  // SUCCESS POPUP
  // =====================================================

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

  // =====================================================
  // BACKEND SAVE
  // =====================================================

  const saveProductsToBackend = async (
    updatedProducts
  ) => {
    console.log(
      "Saving products to backend...",
      updatedProducts
    );

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        "resin-products": updatedProducts,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();

      console.error(
        "Backend returned error:",
        errorText
      );

      throw new Error(
        `Backend error ${response.status}`
      );
    }

    const data = await response.json();

    const savedProducts = Array.isArray(
      data?.["resin-products"]
    )
      ? data["resin-products"]
      : updatedProducts;

    setProducts(savedProducts);

    localStorage.setItem(
      "resin-products",
      JSON.stringify(savedProducts)
    );

    setBackendStatus("connected");

    console.log(
      "PRODUCTS SAVED SUCCESSFULLY:",
      savedProducts
    );

    return savedProducts;
  };

  // =====================================================
  // LOGIN CHECK
  // =====================================================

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

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleAdminLogout = () => {
    localStorage.removeItem(
      "resin-current-user"
    );

    localStorage.removeItem(
      "resin-admin-logged-in"
    );

    setCurrentUser(null);

    navigate("/admin-login");
  };

  // =====================================================
  // NOTIFICATIONS
  // =====================================================

  const unreadNotifications =
    notifications.filter(
      (notification) =>
        !notification.read
    ).length;

  const handleNotificationClick = () => {
    setShowNotifications(
      (previous) => !previous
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

    setNotifications(
      updatedNotifications
    );

    localStorage.setItem(
      "resin-notifications",
      JSON.stringify(
        updatedNotifications
      )
    );
  };

  // =====================================================
  // PRODUCT INPUT
  // =====================================================

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setProduct((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // =====================================================
  // IMAGE
  // =====================================================

  const handleImageChange = (e) => {
    const file =
      e.target.files?.[0];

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

  // =====================================================
  // SELECTED SIZES
  // =====================================================

  const selectedSizes = product.sizes
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean);

  // =====================================================
  // SIZE PRICE
  // =====================================================

  const updateSizePrice = (
    size,
    value
  ) => {
    setProduct((previous) => ({
      ...previous,

      sizePricing: {
        ...previous.sizePricing,

        [size]: {
          ...previous.sizePricing?.[size],

          price: value,

          bulkRates: {
            ...previous.sizePricing?.[size]
              ?.bulkRates,
          },
        },
      },
    }));
  };

  // =====================================================
  // BULK PRICE
  // =====================================================

  const updateSizeBulkRate = (
    size,
    quantity,
    value
  ) => {
    setProduct((previous) => ({
      ...previous,

      sizePricing: {
        ...previous.sizePricing,

        [size]: {
          ...previous.sizePricing?.[size],

          price:
            previous.sizePricing?.[size]
              ?.price || "",

          bulkRates: {
            ...previous.sizePricing?.[size]
              ?.bulkRates,

            [quantity]: value,
          },
        },
      },
    }));
  };

  // =====================================================
  // TOGGLE SIZE
  // =====================================================

  const toggleSize = (size) => {
    const currentlySelected =
      selectedSizes.includes(size);

    let updatedSizes;

    if (currentlySelected) {
      updatedSizes =
        selectedSizes.filter(
          (item) => item !== size
        );
    } else {
      updatedSizes = [
        ...selectedSizes,
        size,
      ];
    }

    const updatedPricing = {
      ...product.sizePricing,
    };

    if (currentlySelected) {
      delete updatedPricing[size];
    } else {
      updatedPricing[size] = {
        price:
          product.sizePricing?.[size]
            ?.price || "",

        bulkRates: {
          10:
            product.sizePricing?.[size]
              ?.bulkRates?.[10] || "",

          50:
            product.sizePricing?.[size]
              ?.bulkRates?.[50] || "",

          100:
            product.sizePricing?.[size]
              ?.bulkRates?.[100] || "",

          200:
            product.sizePricing?.[size]
              ?.bulkRates?.[200] || "",
        },
      };
    }

    setProduct((previous) => ({
      ...previous,

      sizes:
        updatedSizes.join(", "),

      sizePricing:
        updatedPricing,
    }));
  };

  // =====================================================
  // SAVE PRODUCT
  // =====================================================

  const handleSaveProduct = async (e) => {
    e.preventDefault();

    if (savingProduct) return;

    if (
      !product.name.trim() ||
      !product.category ||
      !product.description.trim()
    ) {
      alert(
        "Please fill Product Name, Category and Description."
      );

      return;
    }

    if (
      selectedSizes.length === 0 &&
      !product.price
    ) {
      alert(
        "Please enter a price or select a size."
      );

      return;
    }

    if (selectedSizes.length > 0) {
      const missingPrice =
        selectedSizes.some(
          (size) =>
            !product
              .sizePricing?.[size]
              ?.price
        );

      if (missingPrice) {
        alert(
          "Please enter price for every selected size."
        );

        return;
      }
    }

    const oldProduct =
      editingId
        ? products.find(
            (item) =>
              item.id === editingId
          )
        : null;

    const finalImage =
      imagePreview ||
      oldProduct?.image ||
      "";

    if (!finalImage) {
      alert(
        "Please select a product image."
      );

      return;
    }

    // =================================================
    // FORMAT SIZE PRICING
    // =================================================

    const formattedSizePricing = {};

    selectedSizes.forEach(
      (size) => {
        const pricing =
          product.sizePricing?.[size] ||
          {};

        formattedSizePricing[size] = {
          price:
            Number(
              pricing.price
            ) || 0,

          bulkRates: {
            10:
              Number(
                pricing.bulkRates?.[10]
              ) || 0,

            50:
              Number(
                pricing.bulkRates?.[50]
              ) || 0,

            100:
              Number(
                pricing.bulkRates?.[100]
              ) || 0,

            200:
              Number(
                pricing.bulkRates?.[200]
              ) || 0,
          },
        };
      }
    );

    let defaultPrice =
      Number(
        product.price
      ) || 0;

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

    // =================================================
    // FINAL PRODUCT
    // =================================================

    const formattedProduct = {
      ...product,

      id:
        editingId ||
        Date.now(),

      name:
        product.name.trim(),

      price:
        defaultPrice,

      sizes:
        selectedSizes,

      sizePricing:
        formattedSizePricing,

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
          product.stock
        ) || 0,

      description:
        product.description.trim(),

      bestseller:
        Boolean(
          product.bestseller
        ),

      image:
        finalImage,

      updatedAt:
        new Date().toISOString(),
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
    } else {
      updatedProducts = [
        ...products,
        formattedProduct,
      ];
    }

    // =================================================
    // SAVE
    // =================================================

    try {
      setSavingProduct(true);

      await saveProductsToBackend(
        updatedProducts
      );

      showSuccessPopup(
        editingId
          ? "Product updated successfully! ✨"
          : "Product added successfully! 🎉"
      );

      resetForm();
    } catch (error) {
      console.error(
        "PRODUCT SAVE FAILED:",
        error
      );

      alert(
        "Product server par save nahi hua.\n\nPlease make sure backend is running on port 8000."
      );
    } finally {
      setSavingProduct(false);
    }
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = (item) => {
    const itemSizes =
      Array.isArray(
        item.sizes
      )
        ? item.sizes
        : [];

    let convertedPricing = {
      ...(item.sizePricing || {}),
    };

    if (
      Object.keys(
        convertedPricing
      ).length === 0 &&
      itemSizes.length > 0
    ) {
      itemSizes.forEach(
        (size) => {
          convertedPricing[size] = {
            price:
              item.price || "",

            bulkRates: {
              10:
                item.bulkRates?.[10] ||
                "",

              50:
                item.bulkRates?.[50] ||
                "",

              100:
                item.bulkRates?.[100] ||
                "",

              200:
                item.bulkRates?.[200] ||
                "",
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
        convertedPricing,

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
        Boolean(
          item.bestseller
        ),
    });

    setImagePreview(
      item.image || ""
    );

    setEditingId(
      item.id
    );

    setShowForm(true);

    setShowOrders(false);

    setShowCustomOrders(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // DELETE PRODUCT
  // =====================================================

  const handleDelete = async (id) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this product?"
      );

    if (!confirmed) return;

    const updatedProducts =
      products.filter(
        (item) =>
          item.id !== id
      );

    try {
      await saveProductsToBackend(
        updatedProducts
      );

      showSuccessPopup(
        "Product deleted successfully! 🗑️"
      );
    } catch (error) {
      console.error(
        "DELETE FAILED:",
        error
      );

      alert(
        "Product server se delete nahi hua."
      );
    }
  };

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setProduct({
      ...EMPTY_PRODUCT,
      sizePricing: {},
    });

    setImagePreview("");

    setEditingId(null);

    setShowForm(false);
  };

  // =====================================================
  // ORDERS
  // =====================================================

  const handleOrderStatus = (
    orderId,
    newStatus
  ) => {
    const updatedOrders =
      orders.map(
        (order) =>
          order.orderId === orderId
            ? {
                ...order,
                status:
                  newStatus,
              }
            : order
      );

    setOrders(
      updatedOrders
    );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(
        updatedOrders
      )
    );
  };

  const handlePaymentStatus = (
    orderId,
    newPaymentStatus
  ) => {
    const updatedOrders =
      orders.map(
        (order) =>
          order.orderId === orderId
            ? {
                ...order,
                paymentStatus:
                  newPaymentStatus,
              }
            : order
      );

    setOrders(
      updatedOrders
    );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(
        updatedOrders
      )
    );
  };

  const handleDeleteOrder = (
    orderId
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this order?"
      );

    if (!confirmed) return;

    const updatedOrders =
      orders.filter(
        (order) =>
          order.orderId !==
          orderId
      );

    setOrders(
      updatedOrders
    );

    localStorage.setItem(
      "resin-orders",
      JSON.stringify(
        updatedOrders
      )
    );
  };

  // =====================================================
  // CUSTOM ORDERS
  // =====================================================

  const handleCustomOrderStatus = (
    orderId,
    newStatus
  ) => {
    const updated =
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

    setCustomOrders(
      updated
    );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updated)
    );
  };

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

    const updated =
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

    setCustomOrders(
      updated
    );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updated)
    );

    showSuccessPopup(
      "Final price added successfully! 💰"
    );
  };

  const handleDeleteCustomOrder = (
    orderId
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this custom order?"
      );

    if (!confirmed) return;

    const updated =
      customOrders.filter(
        (order) =>
          order.id !== orderId
      );

    setCustomOrders(
      updated
    );

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updated)
    );
  };

  // =====================================================
  // DASHBOARD
  // =====================================================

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

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="admin-page">

      {/* ================================================= */}
      {/* NAVBAR */}
      {/* ================================================= */}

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

        {/* BACKEND STATUS */}

        <div
          style={{
            fontSize: "12px",
            marginRight: "10px",
          }}
        >
          {backendStatus ===
            "connected" && (
            <span>
              🟢 Server Connected
            </span>
          )}

          {backendStatus ===
            "checking" && (
            <span>
              🟡 Connecting...
            </span>
          )}

          {backendStatus ===
            "error" && (
            <span>
              🔴 Server Error
            </span>
          )}
        </div>

        {/* NOTIFICATIONS */}

        <div className="admin-notification-wrapper">

          <button
            className="admin-notification-btn"
            onClick={
              handleNotificationClick
            }
          >
            🔔

            {unreadNotifications >
              0 && (
              <span className="admin-notification-count">
                {
                  unreadNotifications
                }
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
                    {unreadNotifications >
                    0
                      ? `${unreadNotifications} unread notification${
                          unreadNotifications >
                          1
                            ? "s"
                            : ""
                        }`
                      : "No unread notifications"}
                  </p>
                </div>

                {notifications.length >
                  0 && (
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

                {notifications.length ===
                0 ? (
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
                    (
                      notification
                    ) => (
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
                            {
                              notification.title
                            }
                          </strong>

                          <p>
                            {
                              notification.message
                            }
                          </p>

                          <small>
                            {
                              notification.date
                            }
                            {" • "}
                            {
                              notification.time
                            }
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

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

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

      {/* ================================================= */}
      {/* DASHBOARD */}
      {/* ================================================= */}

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

      {/* ================================================= */}
      {/* TABS */}
      {/* ================================================= */}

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
            setShowForm(false);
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
            setShowForm(false);
          }}
        >
          ✨ Custom Orders

          {customOrders.length >
            0 && (
            <span className="admin-order-count">
              {
                customOrders.length
              }
            </span>
          )}
        </button>

      </div>

      {/* ================================================= */}
      {/* ADD PRODUCT BUTTON */}
      {/* ================================================= */}

      {!showOrders &&
        !showCustomOrders &&
        !showForm && (
          <div className="admin-add-area">

            <button
              className="admin-add-btn"
              onClick={() => {
                setProduct({
                  ...EMPTY_PRODUCT,
                  sizePricing: {},
                });

                setImagePreview("");

                setEditingId(null);

                setShowForm(true);
              }}
            >
              ＋ Add New Product
            </button>

          </div>
        )}

      {/* ================================================= */}
      {/* PRODUCT FORM */}
      {/* ================================================= */}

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

              {/* PRODUCT NAME */}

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

              {/* CATEGORY */}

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

              {/* DEFAULT PRICE */}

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

              {/* SIZES */}

              <div className="admin-field full">

                <label>
                  Available Sizes
                </label>

                <div className="admin-size-options">

                  {AVAILABLE_SIZES.map(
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
                        onClick={() =>
                          toggleSize(
                            size
                          )
                        }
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

              {/* SIZE PRICING */}

              {selectedSizes.length >
                0 && (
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
                              onChange={(
                                e
                              ) =>
                                updateSizePrice(
                                  size,
                                  e
                                    .target
                                    .value
                                )
                              }
                            />

                          </div>

                          <h4>
                            Bulk Price Per Piece
                          </h4>

                          <div className="bulk-price-inputs">

                            {[10, 50, 100, 200].map(
                              (quantity) => (
                                <div
                                  key={
                                    quantity
                                  }
                                >

                                  <label>
                                    {quantity} Pieces
                                  </label>

                                  <input
                                    type="number"
                                    placeholder="₹ per piece"
                                    value={
                                      product
                                        .sizePricing?.[
                                        size
                                      ]
                                        ?.bulkRates?.[
                                        quantity
                                      ] ||
                                      ""
                                    }
                                    onChange={(
                                      e
                                    ) =>
                                      updateSizeBulkRate(
                                        size,
                                        quantity,
                                        e
                                          .target
                                          .value
                                      )
                                    }
                                  />

                                </div>
                              )
                            )}

                          </div>

                        </div>
                      )
                    )}

                  </div>

                </div>
              )}

              {/* COLORS */}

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

              {/* STOCK */}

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

              {/* DESCRIPTION */}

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

              {/* BESTSELLER */}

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

              {/* IMAGE */}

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

              {/* BUTTONS */}

              <div className="admin-form-buttons">

                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={
                    resetForm
                  }
                  disabled={
                    savingProduct
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-save-btn"
                  disabled={
                    savingProduct
                  }
                >
                  {savingProduct
                    ? "Saving..."
                    : editingId
                    ? "✓ Save Changes"
                    : "＋ Save Product"}
                </button>

              </div>

            </form>

          </section>
        )}

      {/* ================================================= */}
      {/* PRODUCTS LIST */}
      {/* ================================================= */}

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

            {products.length ===
            0 ? (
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
                          {
                            item.category
                          }
                        </p>

                        <h3>
                          {item.name}
                        </h3>

                        <strong className="admin-product-price">
                          ₹
                          {Number(
                            item.price ||
                              0
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                        {Array.isArray(
                          item.sizes
                        ) &&
                          item.sizes.length >
                            0 && (
                            <div className="admin-size-price-list">

                              <h4>
                                Size Pricing
                              </h4>

                              {item.sizes.map(
                                (
                                  size
                                ) => (
                                  <div
                                    key={
                                      size
                                    }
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
                                        ]
                                          ?.price
                                      }
                                    </p>

                                    {[10, 50, 100, 200].map(
                                      (
                                        quantity
                                      ) =>
                                        Number(
                                          item
                                            .sizePricing?.[
                                            size
                                          ]
                                            ?.bulkRates?.[
                                            quantity
                                          ] || 0
                                        ) >
                                          0 && (
                                          <p
                                            key={
                                              quantity
                                            }
                                          >
                                            {
                                              quantity
                                            }{" "}
                                            pcs: ₹
                                            {
                                              item
                                                .sizePricing?.[
                                                size
                                              ]
                                                ?.bulkRates?.[
                                                quantity
                                              ]
                                            }
                                            /pc
                                          </p>
                                        )
                                    )}

                                  </div>
                                )
                              )}

                            </div>
                          )}

                        {Array.isArray(
                          item.colors
                        ) &&
                          item.colors.length >
                            0 && (
                            <p>
                              <b>
                                Colors:
                              </b>{" "}
                              {
                                item.colors.join(
                                  ", "
                                )
                              }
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

      {/* ================================================= */}
      {/* ORDERS */}
      {/* ================================================= */}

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

          {orders.length ===
          0 ? (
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
                          {
                            order.orderId
                          }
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
                        {
                          order
                            .customer
                            ?.name ||
                          "N/A"
                        }
                      </p>

                      <p>
                        <strong>
                          Email:
                        </strong>{" "}
                        {
                          order.userEmail ||
                          "N/A"
                        }
                      </p>

                      <p>
                        <strong>
                          Mobile:
                        </strong>{" "}
                        {
                          order
                            .customer
                            ?.mobile ||
                          "N/A"
                        }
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
                                {
                                  item.name
                                }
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
                                {
                                  item.quantity
                                }
                              </p>

                              <p>
                                Price: ₹
                                {Number(
                                  item.price ||
                                    0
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
                            order.total ||
                              0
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

                        {TRACKING_STEPS.map(
                          (status) => (
                            <option
                              key={
                                status
                              }
                              value={
                                status
                              }
                            >
                              {
                                status
                              }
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

      {/* ================================================= */}
      {/* CUSTOM ORDERS */}
      {/* ================================================= */}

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
              {
                customOrders.length
              }{" "}
              Requests
            </span>

          </div>

          {customOrders.length ===
          0 ? (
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
                      Custom Order #
                      {
                        order.id
                      }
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
                          order.price ||
                          ""
                        }
                        id={`custom-price-${order.id}`}
                      />

                      <button
                        type="button"
                        onClick={() => {
                          const input =
                            document.getElementById(
                              `custom-price-${order.id}`
                            );

                          if (!input)
                            return;

                          handleCustomOrderPrice(
                            order.id,
                            input.value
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

                      {CUSTOM_ORDER_STEPS.map(
                        (status) => (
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

      {/* ================================================= */}
      {/* SUCCESS POPUP */}
      {/* ================================================= */}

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