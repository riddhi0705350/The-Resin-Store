import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/hooks";
import { apiRequest, fetchProductsCached } from "../utils/api";
import { getDisplayPrice } from "../utils/pricing";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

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

const CATEGORIES = [
  "Keychains",
  "Frames",
  "Clocks",
  "Coasters",
  "Gifts",
  "Pooja",
  "Shubh Labh",
  "Tealight Holders",
  "Varmala",
  "Home Decor",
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

const EMPTY_PRODUCT = {
  name: "",
  category: "",
  price: "",
  sizes: "",
  sizePricing: {},
  colors: "",
  tags: "",
  description: "",
  stock: "",
  bestseller: false,
};

const TAB_TITLES = {
  overview: "Overview",
  products: "Product Manager",
  orders: "Orders Manager",
  custom: "Custom Orders & Quotes",
  notifications: "Notifications",
};

function Admin() {
  const navigate = useNavigate();
  const { adminUser, isAdmin, logoutAdmin } = useAuth();

  // All hooks declared unconditionally before any redirect
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [product, setProduct] = useState(EMPTY_PRODUCT);
  const [imagePreview, setImagePreview] = useState("");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [priceDrafts, setPriceDrafts] = useState({});
  const [successPopup, setSuccessPopup] = useState({ show: false, message: "" });

  const loadAllData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [prodRes, ordRes, custRes, notifRes] = await Promise.all([
        apiRequest("/api/products", { auth: false }),
        apiRequest("/api/orders", { scope: "admin" }),
        apiRequest("/api/custom-orders", { scope: "admin" }),
        apiRequest("/api/notifications", { scope: "admin" }),
      ]);
      setProducts(Array.isArray(prodRes.products) ? prodRes.products : []);
      setOrders(Array.isArray(ordRes.orders) ? ordRes.orders : []);
      setCustomOrders(
        Array.isArray(custRes.customOrders) ? custRes.customOrders : []
      );
      setNotifications(
        Array.isArray(notifRes.notifications) ? notifRes.notifications : []
      );
    } catch {
      // Keep existing state if a transient network glitch occurs
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    Promise.all([
      apiRequest("/api/products", { auth: false }),
      apiRequest("/api/orders", { scope: "admin" }),
      apiRequest("/api/custom-orders", { scope: "admin" }),
      apiRequest("/api/notifications", { scope: "admin" }),
    ])
      .then(([prodRes, ordRes, custRes, notifRes]) => {
        if (cancelled) return;
        setProducts(Array.isArray(prodRes.products) ? prodRes.products : []);
        setOrders(Array.isArray(ordRes.orders) ? ordRes.orders : []);
        setCustomOrders(
          Array.isArray(custRes.customOrders) ? custRes.customOrders : []
        );
        setNotifications(
          Array.isArray(notifRes.notifications) ? notifRes.notifications : []
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.category || "").toLowerCase().includes(q);
      const matchesStock = !lowStockOnly || Number(p.stock ?? 0) <= 10;
      return matchesSearch && matchesStock;
    });
  }, [products, searchTerm, lowStockOnly]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock ?? 0) <= 10),
    [products]
  );

  const pendingVerifications = useMemo(
    () =>
      customOrders.filter(
        (c) => c.paymentStatus === "Payment Verification Pending"
      ),
    [customOrders]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  if (!isAdmin) {
    return <Navigate to="/admin-login" replace />;
  }

  const showSuccess = (message) => {
    setSuccessPopup({ show: true, message });
    setTimeout(() => setSuccessPopup({ show: false, message: "" }), 2200);
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const handleAdminLogout = () => {
    logoutAdmin();
    alert("Logged out from Admin Console.");
    navigate("/admin-login", { replace: true });
  };

  const markAllNotificationsRead = async () => {
    try {
      const data = await apiRequest("/api/notifications/mark-read", {
        method: "POST",
        scope: "admin",
      });
      setNotifications(data.notifications || []);
      alert("All notifications marked as read.");
    } catch {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleSizeChip = (size) => {
    const current = product.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const next = current.includes(size)
      ? current.filter((s) => s !== size)
      : [...current, size];
    setProduct((prev) => ({ ...prev, sizes: next.join(", ") }));
  };

  const updateSizePrice = (size, value) => {
    setProduct((prev) => ({
      ...prev,
      sizePricing: {
        ...prev.sizePricing,
        [size]: {
          ...prev.sizePricing?.[size],
          price: value,
          bulkRates: { ...prev.sizePricing?.[size]?.bulkRates },
        },
      },
    }));
  };

  const updateSizeBulkRate = (size, qty, value) => {
    setProduct((prev) => ({
      ...prev,
      sizePricing: {
        ...prev.sizePricing,
        [size]: {
          ...prev.sizePricing?.[size],
          price: prev.sizePricing?.[size]?.price || "",
          bulkRates: {
            ...prev.sizePricing?.[size]?.bulkRates,
            [qty]: value,
          },
        },
      },
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) {
      alert("Please choose an image file smaller than 3MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleAiGenerateDescription = async () => {
    if (!product.name.trim()) {
      alert("Please enter a product name first.");
      return;
    }
    setAiLoading(true);
    try {
      const data = await apiRequest("/api/ai/generate-description", {
        method: "POST",
        scope: "admin",
        body: {
          name: product.name,
          category: product.category || "Resin Handmade",
          sizes: product.sizes,
          colors: product.colors,
          price: product.price,
        },
      });
      setProduct((prev) => ({
        ...prev,
        description: data.description || prev.description,
        tags: Array.isArray(data.tags) ? data.tags.join(", ") : prev.tags,
      }));
      alert("AI generated product description & tags! ✨");
    } catch (err) {
      alert(err.message || "Could not generate description.");
    } finally {
      setAiLoading(false);
    }
  };

  const resetForm = () => {
    setProduct(EMPTY_PRODUCT);
    setImagePreview("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!product.name.trim() || !product.category.trim() || !product.description.trim()) {
      alert("Please fill Product Name, Category and Description.");
      return;
    }

    const selectedSizes = product.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (selectedSizes.length === 0 && !product.price) {
      alert("Please enter a price or select size-wise pricing.");
      return;
    }

    if (
      selectedSizes.length > 0 &&
      selectedSizes.some((size) => !product.sizePricing?.[size]?.price)
    ) {
      alert("Please enter a price for every selected size.");
      return;
    }

    const formattedSizePricing = {};
    selectedSizes.forEach((size) => {
      const pricing = product.sizePricing?.[size] || {};
      formattedSizePricing[size] = {
        price: Number(pricing.price) || 0,
        bulkRates: {
          10: Number(pricing.bulkRates?.[10]) || 0,
          50: Number(pricing.bulkRates?.[50]) || 0,
          100: Number(pricing.bulkRates?.[100]) || 0,
          200: Number(pricing.bulkRates?.[200]) || 0,
        },
      };
    });

    const defaultPrice =
      selectedSizes.length > 0
        ? Number(formattedSizePricing[selectedSizes[0]]?.price) || 0
        : Number(product.price) || 0;

    const payload = {
      name: product.name.trim(),
      category: product.category.trim(),
      description: product.description.trim(),
      price: defaultPrice,
      sizes: selectedSizes,
      sizePricing: formattedSizePricing,
      colors: product.colors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      tags: product.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      stock: Number(product.stock || 0),
      bestseller: Boolean(product.bestseller),
      image: imagePreview || PRODUCT_PLACEHOLDER,
    };

    setSaving(true);
    try {
      if (editingId) {
        const res = await apiRequest(
          `/api/products/${encodeURIComponent(editingId)}`,
          { method: "PUT", scope: "admin", body: payload }
        );
        setProducts((prev) =>
          prev.map((item) => (item.id === editingId ? res.product : item))
        );
        showSuccess("Product updated successfully! ✨");
      } else {
        const res = await apiRequest("/api/products", {
          method: "POST",
          scope: "admin",
          body: payload,
        });
        setProducts((prev) => [res.product, ...prev]);
        showSuccess("Product added successfully! 🎉");
      }
      fetchProductsCached();
      resetForm();
    } catch (err) {
      alert(err.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    const itemSizes = Array.isArray(item.sizes) ? item.sizes : [];
    setProduct({
      name: item.name || "",
      category: item.category || "",
      price: item.price ?? "",
      sizes: itemSizes.join(", "),
      sizePricing: item.sizePricing || {},
      colors: Array.isArray(item.colors) ? item.colors.join(", ") : "",
      tags: Array.isArray(item.tags) ? item.tags.join(", ") : "",
      description: item.description || "",
      stock: item.stock ?? "",
      bestseller: Boolean(item.bestseller),
    });
    setImagePreview(item.image || "");
    setEditingId(item.id);
    setShowForm(true);
    setActiveTab("products");
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    try {
      await apiRequest(`/api/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
        scope: "admin",
      });
      setProducts((prev) => prev.filter((item) => item.id !== id));
      fetchProductsCached();
      alert("Product deleted.");
    } catch (err) {
      alert(err.message || "Could not delete product.");
    }
  };

  const handleOrderUpdate = async (orderId, patch) => {
    try {
      const res = await apiRequest(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        scope: "admin",
        body: patch,
      });
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? res.order : o))
      );
      if (patch.status === "Cancelled") {
        const refreshed = await fetchProductsCached();
        setProducts(refreshed);
      }
    } catch (err) {
      alert(err.message || "Could not update order.");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Delete this order record?")) return;
    try {
      await apiRequest(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
        scope: "admin",
      });
      setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    } catch (err) {
      alert(err.message || "Could not delete order.");
    }
  };

  const handleCustomUpdate = async (id, patch, successMsg) => {
    try {
      const res = await apiRequest(
        `/api/custom-orders/${encodeURIComponent(id)}`,
        { method: "PATCH", scope: "admin", body: patch }
      );
      setCustomOrders((prev) =>
        prev.map((o) => (o.id === id ? res.customOrder : o))
      );
      if (successMsg) alert(successMsg);
    } catch (err) {
      alert(err.message || "Could not update custom order.");
    }
  };

  const handleDeleteCustomOrder = async (id) => {
    if (!window.confirm("Delete this custom order request?")) return;
    try {
      await apiRequest(`/api/custom-orders/${encodeURIComponent(id)}`, {
        method: "DELETE",
        scope: "admin",
      });
      setCustomOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      alert(err.message || "Could not delete custom order.");
    }
  };

  const pendingOrders = orders.filter(
    (o) => !o.status || o.status === "Order Placed" || o.status === "Processing"
  ).length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;
  const totalSales = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const selectedSizes = product.sizes
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="adm-shell">
      <div
        className={`adm-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* DEDICATED ADMIN SIDEBAR (NO CUSTOMER LINKS) */}
      <aside className={`adm-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="adm-brand">
          <div className="adm-brand-mark">R</div>
          <div>
            <strong>Resinera</strong>
            <span>Admin Console</span>
          </div>
        </div>

        <nav className="adm-nav">
          <button
            type="button"
            className={`adm-nav-item ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => switchTab("overview")}
          >
            <span>📊 Overview</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeTab === "products" ? "active" : ""}`}
            onClick={() => switchTab("products")}
          >
            <span>🛍️ Products</span>
            <span className="adm-nav-pill">{products.length}</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => switchTab("orders")}
          >
            <span>📦 Orders</span>
            <span className="adm-nav-pill">{orders.length}</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeTab === "custom" ? "active" : ""}`}
            onClick={() => switchTab("custom")}
          >
            <span>✨ Custom Orders</span>
            {pendingVerifications.length > 0 ? (
              <span className="adm-nav-pill alert">
                {pendingVerifications.length}
              </span>
            ) : (
              <span className="adm-nav-pill">{customOrders.length}</span>
            )}
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeTab === "notifications" ? "active" : ""}`}
            onClick={() => switchTab("notifications")}
          >
            <span>🔔 Notifications</span>
            {unreadCount > 0 && (
              <span className="adm-nav-pill alert">{unreadCount}</span>
            )}
          </button>
        </nav>

        <div className="adm-sidebar-foot">
          <div className="adm-admin-chip">
            <strong>{adminUser?.name || "Store Admin"}</strong>
            <small>{adminUser?.email}</small>
          </div>
          <button
            type="button"
            className="adm-logout-btn"
            onClick={handleAdminLogout}
          >
            🚪 Logout Admin
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-menu-toggle"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <h1>{TAB_TITLES[activeTab]}</h1>
          </div>

          <div className="adm-topbar-right">
            <button
              type="button"
              className="adm-refresh-btn"
              onClick={loadAllData}
              disabled={loading}
            >
              {loading ? "Syncing…" : "↻ Refresh"}
            </button>
          </div>
        </header>

        <main className="adm-content">
          {/* KPIs */}
          <div className="adm-kpi-grid trs-fade-up">
            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">💰</div>
              <div>
                <p>Total Revenue</p>
                <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
              </div>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">📦</div>
              <div>
                <p>Total Orders</p>
                <h2>{orders.length}</h2>
              </div>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">⏳</div>
              <div>
                <p>Pending</p>
                <h2>{pendingOrders}</h2>
              </div>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">🚚</div>
              <div>
                <p>Delivered</p>
                <h2>{deliveredOrders}</h2>
              </div>
            </div>
            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">🛍️</div>
              <div>
                <p>Products</p>
                <h2>{products.length}</h2>
              </div>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="adm-overview-grid trs-fade-up" key="overview">
              <section className="adm-panel">
                <div className="adm-panel-head">
                  <h2>Recent Orders</h2>
                  <button
                    type="button"
                    className="adm-btn adm-btn-soft"
                    onClick={() => switchTab("orders")}
                  >
                    Manage All →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p style={{ color: "#77686a" }}>No orders yet.</p>
                ) : (
                  orders.slice(0, 5).map((o) => (
                    <div className="adm-alert-row" key={o.orderId}>
                      <div>
                        <strong>#{o.orderId}</strong> — {o.customer?.name}
                        <div style={{ fontSize: "12px", color: "#77686a" }}>
                          {o.status} • {o.paymentStatus}
                        </div>
                      </div>
                      <strong>₹{Number(o.total || 0).toLocaleString("en-IN")}</strong>
                    </div>
                  ))
                )}
              </section>

              <section className="adm-panel">
                <div className="adm-panel-head">
                  <h2>Action Alerts</h2>
                </div>

                {pendingVerifications.length > 0 && (
                  <div className="adm-alert-row warn">
                    <span>
                      💳 <strong>{pendingVerifications.length}</strong> custom UPI
                      payment(s) need verification
                    </span>
                    <button
                      type="button"
                      className="adm-btn adm-btn-soft"
                      onClick={() => switchTab("custom")}
                    >
                      Verify
                    </button>
                  </div>
                )}

                {lowStockProducts.length === 0 ? (
                  <div className="adm-alert-row">
                    <span>✅ All products have healthy stock levels.</span>
                  </div>
                ) : (
                  lowStockProducts.slice(0, 5).map((p) => (
                    <div className="adm-alert-row warn" key={p.id}>
                      <span>
                        ⚠️ <strong>{p.name}</strong> ({p.stock} left)
                      </span>
                      <button
                        type="button"
                        className="adm-btn adm-btn-soft"
                        onClick={() => handleEdit(p)}
                      >
                        Restock
                      </button>
                    </div>
                  ))
                )}
              </section>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <section className="adm-panel trs-fade-up" key="products">
              <div className="adm-panel-head">
                <input
                  type="text"
                  className="admin-search-bar"
                  placeholder="Search product or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className={`adm-btn ${lowStockOnly ? "adm-btn-primary" : "adm-btn-soft"}`}
                    onClick={() => setLowStockOnly((v) => !v)}
                  >
                    ⚠️ Low Stock ({lowStockProducts.length})
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-primary"
                    onClick={() => {
                      if (showForm && !editingId) {
                        resetForm();
                      } else {
                        setEditingId(null);
                        setProduct(EMPTY_PRODUCT);
                        setImagePreview("");
                        setShowForm(true);
                      }
                    }}
                  >
                    {showForm ? "✕ Close Form" : "+ Add Product"}
                  </button>
                </div>
              </div>

              {showForm && (
                <form
                  className="adm-form-grid trs-pop-in"
                  onSubmit={handleSaveProduct}
                  style={{
                    padding: "18px",
                    marginBottom: "22px",
                    borderRadius: "16px",
                    background: "#fcf8f8",
                    border: "1px solid #eadedf",
                  }}
                >
                  <div className="adm-field full">
                    <h3 style={{ margin: 0 }}>
                      {editingId ? "Edit Product" : "Add New Product"}
                    </h3>
                  </div>

                  <div className="adm-field">
                    <label>Product Name *</label>
                    <input
                      name="name"
                      value={product.name}
                      onChange={handleChange}
                      placeholder="e.g. Pearl Floral Photo Frame"
                    />
                  </div>

                  <div className="adm-field">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={product.category}
                      onChange={handleChange}
                    >
                      <option value="">Select Category</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="adm-field">
                    <label>Base Price (₹)</label>
                    <input
                      type="number"
                      name="price"
                      min="0"
                      value={product.price}
                      onChange={handleChange}
                      placeholder="e.g. 499"
                    />
                  </div>

                  <div className="adm-field">
                    <label>Stock Quantity *</label>
                    <input
                      type="number"
                      name="stock"
                      min="0"
                      value={product.stock}
                      onChange={handleChange}
                      placeholder="e.g. 50"
                    />
                  </div>

                  <div className="adm-field">
                    <label>Colors (comma separated)</label>
                    <input
                      name="colors"
                      value={product.colors}
                      onChange={handleChange}
                      placeholder="Rose Pink, Pearl White, Gold"
                    />
                  </div>

                  <div className="adm-field">
                    <label>Search & AI Tags</label>
                    <input
                      name="tags"
                      value={product.tags}
                      onChange={handleChange}
                      placeholder="wedding, gift, floral, bulk"
                    />
                  </div>

                  <div className="adm-field full">
                    <label>Sizes (click to toggle)</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
                      {AVAILABLE_SIZES.map((size) => (
                        <button
                          type="button"
                          key={size}
                          className={`adm-btn ${
                            selectedSizes.includes(size)
                              ? "adm-btn-primary"
                              : "adm-btn-soft"
                          }`}
                          onClick={() => toggleSizeChip(size)}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedSizes.length > 0 && (
                    <div className="adm-field full" style={{ gap: "10px" }}>
                      {selectedSizes.map((size) => (
                        <div key={size} className="adm-size-box">
                          <strong>Size: {size}</strong>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
                            <input
                              type="number"
                              placeholder="1 pc ₹"
                              value={product.sizePricing?.[size]?.price || ""}
                              onChange={(e) => updateSizePrice(size, e.target.value)}
                              style={{ width: "120px" }}
                            />
                            {[10, 50, 100, 200].map((qty) => (
                              <input
                                key={qty}
                                type="number"
                                placeholder={`${qty}+ ₹`}
                                value={product.sizePricing?.[size]?.bulkRates?.[qty] || ""}
                                onChange={(e) =>
                                  updateSizeBulkRate(size, qty, e.target.value)
                                }
                                style={{ width: "105px" }}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="adm-field full">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                      <label>Description *</label>
                      <button
                        type="button"
                        className="ai-inline-btn"
                        disabled={aiLoading}
                        onClick={handleAiGenerateDescription}
                      >
                        {aiLoading ? "Generating…" : "✨ AI Generate Description"}
                      </button>
                    </div>
                    <textarea
                      name="description"
                      rows={4}
                      value={product.description}
                      onChange={handleChange}
                      placeholder="Describe this handmade creation..."
                    />
                  </div>

                  <div className="adm-field">
                    <label>Product Image (max 3MB)</label>
                    <input type="file" accept="image/*" onChange={handleImageChange} />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        style={{
                          width: "84px",
                          height: "84px",
                          objectFit: "cover",
                          borderRadius: "10px",
                          marginTop: "6px",
                        }}
                      />
                    )}
                  </div>

                  <div className="adm-field">
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "22px" }}>
                      <input
                        type="checkbox"
                        name="bestseller"
                        checked={product.bestseller}
                        onChange={handleChange}
                      />
                      Mark as Bestseller
                    </label>
                  </div>

                  <div className="adm-field full" style={{ flexDirection: "row", gap: "10px" }}>
                    <button
                      type="submit"
                      className="adm-btn adm-btn-primary"
                      disabled={saving}
                    >
                      {saving ? "Saving…" : editingId ? "Update Product" : "Save Product"}
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-soft"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {filteredProducts.length === 0 ? (
                <p style={{ color: "#77686a" }}>No matching products found.</p>
              ) : (
                <div className="adm-prod-grid">
                  {filteredProducts.map((item) => (
                    <article className="adm-prod-card" key={item.id}>
                      <div className="adm-prod-img">
                        <img
                          src={item.image || PRODUCT_PLACEHOLDER}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                        />
                        {item.bestseller && (
                          <span className="admin-product-badge">Bestseller</span>
                        )}
                      </div>
                      <div className="adm-prod-body">
                        <small>{item.category}</small>
                        <h3>{item.name}</h3>
                        <p className="adm-prod-meta">
                          <strong>₹{getDisplayPrice(item).toLocaleString("en-IN")}</strong> • Stock:{" "}
                          {item.stock ?? 0}
                          {Number(item.stock ?? 0) <= 10 && (
                            <span className="admin-low-stock-badge">Low</span>
                          )}
                        </p>
                        <div className="adm-prod-actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn-soft"
                            onClick={() => handleEdit(item)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn-danger"
                            onClick={() => handleDeleteProduct(item.id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ORDERS TAB */}
          {activeTab === "orders" && (
            <section className="adm-panel trs-fade-up" key="orders">
              <div className="adm-panel-head">
                <h2>Customer Orders ({orders.length})</h2>
              </div>

              {orders.length === 0 ? (
                <p style={{ color: "#77686a" }}>No orders placed yet.</p>
              ) : (
                <div className="adm-order-list">
                  {orders.map((order) => (
                    <div className="adm-order-card" key={order.orderId}>
                      <div className="adm-order-top">
                        <h3>Order #{order.orderId}</h3>
                        <strong>₹{Number(order.total || 0).toLocaleString("en-IN")}</strong>
                      </div>
                      <p style={{ fontSize: "13.5px", color: "#4a373b" }}>
                        <strong>{order.customer?.name}</strong> • {order.customer?.mobile} •{" "}
                        {order.customer?.address}, {order.customer?.city},{" "}
                        {order.customer?.state} - {order.customer?.pincode}
                      </p>
                      {order.couponCode && (
                        <p style={{ fontSize: "13px", color: "#15803d", marginTop: "4px" }}>
                          Coupon: <strong>{order.couponCode}</strong> (−₹{order.discount})
                        </p>
                      )}
                      {order.isGift && order.giftMessage && (
                        <p style={{ fontSize: "13px", color: "#70434d", marginTop: "4px" }}>
                          🎁 Gift Message: {order.giftMessage}
                        </p>
                      )}

                      <div className="admin-order-products" style={{ marginTop: "10px" }}>
                        {order.items?.map((item, idx) => (
                          <div className="admin-order-product" key={`${item.id}-${idx}`}>
                            <img
                              src={item.image || PRODUCT_PLACEHOLDER}
                              alt={item.name}
                              loading="lazy"
                            />
                            <div>
                              <strong>{item.name}</strong>
                              <p>
                                Qty: {item.quantity} • ₹
                                {Number(item.price || 0).toLocaleString("en-IN")}
                                {item.selectedSize ? ` • ${item.selectedSize}` : ""}
                                {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="adm-order-controls">
                        <select
                          value={order.paymentStatus || "Pending"}
                          onChange={(e) =>
                            handleOrderUpdate(order.orderId, {
                              paymentStatus: e.target.value,
                            })
                          }
                        >
                          <option value="Pending">Payment Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Failed">Failed</option>
                        </select>
                        <select
                          value={order.status || "Order Placed"}
                          onChange={(e) =>
                            handleOrderUpdate(order.orderId, { status: e.target.value })
                          }
                        >
                          {TRACKING_STEPS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger"
                          onClick={() => handleDeleteOrder(order.orderId)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* CUSTOM ORDERS TAB */}
          {activeTab === "custom" && (
            <section className="adm-panel trs-fade-up" key="custom">
              <div className="adm-panel-head">
                <h2>Custom Orders & Return Gift Quotes ({customOrders.length})</h2>
              </div>

              {customOrders.length === 0 ? (
                <p style={{ color: "#77686a" }}>No custom requests yet.</p>
              ) : (
                <div className="adm-order-list">
                  {customOrders.map((order) => {
                    const payBadgeClass =
                      order.paymentStatus === "Paid"
                        ? "paid"
                        : order.paymentStatus === "Payment Verification Pending"
                        ? "pending-verify"
                        : "pending";

                    return (
                      <div className="adm-order-card" key={order.id}>
                        <div className="adm-order-top">
                          <h3>
                            {order.orderType === "Return Gift Quote" ? "🎁" : "✨"}{" "}
                            {order.id}
                          </h3>
                          <span className={`admin-payment-verify-badge ${payBadgeClass}`}>
                            {order.paymentStatus || "Not Set"}
                          </span>
                        </div>

                        <div className="admin-custom-details">
                          <p><strong>Customer:</strong> {order.customerName} ({order.userEmail})</p>
                          <p><strong>Mobile:</strong> {order.mobile}</p>
                          <p><strong>Product:</strong> {order.productType}</p>
                          {order.occasion && <p><strong>Occasion:</strong> {order.occasion}</p>}
                          {order.quantity && <p><strong>Quantity:</strong> {order.quantity} pcs</p>}
                          {order.minBudget && order.maxBudget && (
                            <p><strong>Budget/pc:</strong> ₹{order.minBudget} – ₹{order.maxBudget}</p>
                          )}
                          {order.size && <p><strong>Size:</strong> {order.size}</p>}
                          {order.nameText && <p><strong>Name/Text:</strong> {order.nameText}</p>}
                          {order.themeColor && <p><strong>Theme:</strong> {order.themeColor}</p>}
                          <p><strong>Instructions:</strong> {order.instructions}</p>
                        </div>

                        {(order.photo || order.referenceImage) && (
                          <div className="admin-custom-images">
                            {order.photo && <img src={order.photo} alt="Customer upload" />}
                            {order.referenceImage && (
                              <img src={order.referenceImage} alt="Reference design" />
                            )}
                          </div>
                        )}

                        <div className="adm-order-controls">
                          <input
                            type="number"
                            placeholder="Final quote ₹"
                            value={priceDrafts[order.id] ?? order.price ?? ""}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="adm-btn adm-btn-primary"
                            onClick={() =>
                              handleCustomUpdate(
                                order.id,
                                { price: Number(priceDrafts[order.id] ?? order.price) },
                                "Final quote updated!"
                              )
                            }
                          >
                            Set Price
                          </button>

                          {order.paymentStatus === "Payment Verification Pending" && (
                            <button
                              type="button"
                              className="adm-btn adm-btn-success"
                              onClick={() =>
                                handleCustomUpdate(
                                  order.id,
                                  { paymentStatus: "Paid", status: "In Progress" },
                                  "UPI payment verified! ✅"
                                )
                              }
                            >
                              ✓ Verify Payment
                            </button>
                          )}

                          <select
                            value={order.status || "New Request"}
                            onChange={(e) =>
                              handleCustomUpdate(order.id, { status: e.target.value })
                            }
                          >
                            {CUSTOM_ORDER_STEPS.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>

                          <button
                            type="button"
                            className="adm-btn adm-btn-danger"
                            onClick={() => handleDeleteCustomOrder(order.id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === "notifications" && (
            <section className="adm-panel trs-fade-up" key="notifications">
              <div className="adm-panel-head">
                <h2>Notifications ({unreadCount} unread)</h2>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    className="adm-btn adm-btn-soft"
                    onClick={markAllNotificationsRead}
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p style={{ color: "#77686a" }}>No notifications yet.</p>
              ) : (
                <div className="adm-order-list">
                  {notifications.map((n) => (
                    <div
                      className={`adm-alert-row ${n.read ? "" : "warn"}`}
                      key={n.id}
                    >
                      <div>
                        <strong>{n.title}</strong>
                        <p style={{ margin: "2px 0", fontSize: "13px" }}>{n.message}</p>
                        <small style={{ color: "#77686a" }}>
                          {n.date} • {n.time}
                        </small>
                      </div>
                      {!n.read && <span className="adm-nav-pill alert">New</span>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {successPopup.show && (
        <div
          className="success-popup-overlay"
          onClick={() => setSuccessPopup({ show: false, message: "" })}
        >
          <div className="success-popup" onClick={(e) => e.stopPropagation()}>
            <div className="success-popup-icon">✓</div>
            <h3>Success!</h3>
            <p>{successPopup.message}</p>
            <button
              type="button"
              onClick={() => setSuccessPopup({ show: false, message: "" })}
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
