import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // SEARCH STATES
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // NOTIFICATION STATES
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const navigate = useNavigate();

  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  const [loggedInUser, setLoggedInUser] = useState(currentUser);

  // ================= LOAD NOTIFICATIONS =================

  useEffect(() => {
    const loadNotifications = () => {
      const savedNotifications = JSON.parse(
        localStorage.getItem("resin-notifications") || "[]"
      );

      setNotifications(savedNotifications);
    };

    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const unreadNotifications = notifications.filter(
    (notification) => !notification.read
  );

  // ================= MARK AS READ =================

  const markNotificationsAsRead = () => {
    const updatedNotifications = notifications.map(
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

  // ================= LOGOUT =================

  const handleLogout = () => {
    localStorage.removeItem("resin-current-user");

    setLoggedInUser(null);
    setSettingsOpen(false);
    setMenuOpen(false);

    alert("You have been logged out.");

    navigate("/");
  };

  // ================= SEARCH FUNCTION =================

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    navigate(
      `/shop?search=${encodeURIComponent(
        searchQuery.trim()
      )}`
    );

    setSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <>
      {/* ================= ANNOUNCEMENT BAR ================= */}

      <div className="announcement-bar">
        <div className="announcement-track">

          <span>
            ✨ Handmade with Love | Pan India Delivery Available
          </span>

          <span>
            🎁 Get 10% OFF on your first order — Use Coupon:{" "}
            <strong>FIRST10</strong>
          </span>

          <span>
            ✨ Handmade with Love | Pan India Delivery Available
          </span>

          <span>
            🎁 Get 10% OFF on your first order — Use Coupon:{" "}
            <strong>FIRST10</strong>
          </span>

        </div>
      </div>

      {/* ================= NAVBAR ================= */}

      <nav className="navbar">

        <button
          className="menu-button"
          onClick={() => setMenuOpen(true)}
          title="Menu"
        >
          ☰
        </button>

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

          <Link to="/custom-order">
            Custom Orders
          </Link>

          <a href="/#about">
            About
          </a>

        </div>

        {/* ================= NAV ICONS ================= */}

        <div className="nav-icons">

          {/* SEARCH */}

          <button
            className="nav-search"
            title="Search"
            onClick={() => setSearchOpen(true)}
          >
            🔍
          </button>

          {/* ================= ORDER NOTIFICATION ================= */}

          {loggedInUser?.role === "admin" && (

            <div className="notification-wrapper">

              <button
                className="notification-btn"
                title="Order Notifications"
                onClick={() => {
                  setNotificationOpen(
                    !notificationOpen
                  );

                  if (!notificationOpen) {
                    markNotificationsAsRead();
                  }
                }}
              >
                🔔

                {unreadNotifications.length > 0 && (
                  <span className="notification-count">
                    {unreadNotifications.length}
                  </span>
                )}

              </button>

              {notificationOpen && (

                <div className="notification-popup">

                  <div className="notification-header">

                    <h3>
                      Order Notifications
                    </h3>

                    <button
                      onClick={() =>
                        setNotificationOpen(false)
                      }
                    >
                      ×
                    </button>

                  </div>

                  {notifications.length === 0 ? (

                    <p className="no-notifications">
                      No new orders yet 🎉
                    </p>

                  ) : (

                    <div className="notification-list">

                      {notifications.map(
                        (notification) => (

                          <div
                            className="notification-item"
                            key={notification.id}
                            onClick={() => {
                              setNotificationOpen(false);

                              navigate("/admin");
                            }}
                          >

                            <div className="notification-icon">
                              🛍️
                            </div>

                            <div className="notification-content">

                              <strong>
                                {notification.title}
                              </strong>

                              <p>
                                {notification.message}
                              </p>

                              <span>
                                Order ID:{" "}
                                {notification.orderId}
                              </span>

                              <small>
                                {notification.date} •{" "}
                                {notification.time}
                              </small>

                            </div>

                          </div>

                        )
                      )}

                    </div>

                  )}

                  {notifications.length > 0 && (

                    <button
                      className="view-all-orders"
                      onClick={() => {
                        setNotificationOpen(false);

                        navigate("/admin");
                      }}
                    >
                      View All Orders →
                    </button>

                  )}

                </div>

              )}

            </div>

          )}

          {/* WISHLIST */}

          <Link
            to="/wishlist"
            className="nav-wishlist"
            title="Wishlist"
          >
            ♡

            {wishlistCount > 0 && (
              <span className="wishlist-count">
                {wishlistCount}
              </span>
            )}

          </Link>

          {/* USER */}

          {loggedInUser ? (

            <Link
              to="/profile"
              className="nav-user"
              title="My Account"
            >
              👤 {loggedInUser.name}
            </Link>

          ) : (

            <Link
              to="/login"
              className="nav-login"
            >
              Login
            </Link>

          )}

          {/* CART */}

          <Link
            to="/cart"
            className="nav-cart"
            title="Cart"
          >
            🛒

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount}
              </span>
            )}

          </Link>

        </div>

      </nav>

      {/* ================= SEARCH POPUP ================= */}

      {searchOpen && (

        <div
          className="search-overlay"
          onClick={() => setSearchOpen(false)}
        >

          <div
            className="search-popup"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="search-close"
              onClick={() => setSearchOpen(false)}
            >
              ×
            </button>

            <p className="section-small">
              SEARCH THE RESIN STORE
            </p>

            <h2>
              What are you looking for? 🔍
            </h2>

            <form
              className="search-form"
              onSubmit={handleSearch}
            >

              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                autoFocus
              />

              <button
                type="submit"
                className="search-submit-btn"
              >
                Search
              </button>

            </form>

          </div>

        </div>

      )}

      {/* ================= SIDE MENU ================= */}

      {menuOpen && (

        <div
          className="menu-overlay"
          onClick={() => setMenuOpen(false)}
        >

          <div
            className="side-menu"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MENU HEADER */}

            <div className="side-menu-header">

              <h2>
                The Resin Store
              </h2>

              <button
                className="close-menu"
                onClick={() => setMenuOpen(false)}
              >
                ×
              </button>

            </div>

            {/* USER ACCOUNT */}

            {loggedInUser ? (

              <div className="menu-user-box">

                <div className="menu-user-icon">
                  👤
                </div>

                <div>

                  <strong>
                    {loggedInUser.name}
                  </strong>

                  <p>
                    {loggedInUser.email}
                  </p>

                </div>

              </div>

            ) : (

              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
              >
                👤 Login / Signup
              </Link>

            )}

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
            >
              🏠 Home
            </Link>

            <Link
              to="/shop"
              onClick={() => setMenuOpen(false)}
            >
              🛍️ All Products
            </Link>

            <Link
              to="/profile"
              onClick={() => setMenuOpen(false)}
            >
              👤 My Account
            </Link>

            <Link
              to="/wishlist"
              onClick={() => setMenuOpen(false)}
            >
              ♡ My Wishlist

              {wishlistCount > 0 &&
                ` (${wishlistCount})`}
            </Link>

            {/* ADMIN */}

            {loggedInUser?.role === "admin" && (

              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
              >
                ⚙️ Product Manager
              </Link>

            )}

            {/* ================= CATEGORIES ================= */}

            <div className="menu-category">

              <button
                className="category-menu-title"
                onClick={() =>
                  setCategoryOpen(!categoryOpen)
                }
              >

                <span>
                  🛍️ Categories
                </span>

                <span>
                  {categoryOpen ? "−" : "+"}
                </span>

              </button>

              {categoryOpen && (

                <div className="category-menu-list">

                  <p>Resin Art & Decor</p>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Photo Frames
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Clocks
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Name Plates
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Wall Decor
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Home Decor
                  </Link>

                  <p>Resin Accessories</p>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Keychains
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Pendants
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Earrings
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Bangles
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Bookmarks
                  </Link>

                  <p>Gifting</p>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Customized Gifts
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Couple Gifts
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Birthday Gifts
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Anniversary Gifts
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Return Gifts
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Wedding Gifts
                  </Link>

                  <p>Pooja & Festive</p>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Pooja Thali
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Shubh Labh
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Diyas
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Pooja Decor
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Festive Decor
                  </Link>

                  <p>Memory Preservation</p>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Varmala Preservation
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Wedding Memories
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Flower Preservation
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Photo Preservation
                  </Link>

                  <p>Home & Lifestyle</p>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Coasters
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Trays
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Tealight Holders
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Resin Rakhis
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Desk Decor
                  </Link>

                  <Link to="/shop" onClick={() => setMenuOpen(false)}>
                    Decorative Pieces
                  </Link>

                </div>

              )}

            </div>

            {/* OTHER LINKS */}

            <Link
              to="/orders"
              onClick={() => setMenuOpen(false)}
            >
              📦 My Orders
            </Link>

            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
            >
              🛒 My Cart
            </Link>

            <a
              href="/#custom-order"
              onClick={() => setMenuOpen(false)}
            >
              ✨ Custom Orders
            </a>

            <a
              href="/#about"
              onClick={() => setMenuOpen(false)}
            >
              ℹ️ About Us
            </a>

            {/* ================= SETTINGS ================= */}

            {loggedInUser && (

              <div className="menu-settings">

                <button
                  className="settings-menu-title"
                  onClick={() =>
                    setSettingsOpen(!settingsOpen)
                  }
                >

                  <span>
                    ⚙️ Settings
                  </span>

                  <span>
                    {settingsOpen ? "−" : "+"}
                  </span>

                </button>

                {settingsOpen && (

                  <div className="settings-menu-list">

                    <div className="settings-user-info">

                      <strong>
                        {loggedInUser.name}
                      </strong>

                      <p>
                        {loggedInUser.email}
                      </p>

                    </div>

                    <Link
                      to="/profile"
                      onClick={() => {
                        setSettingsOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      👤 My Account
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => {
                        setSettingsOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      📦 My Orders
                    </Link>

                    <button
                      className="menu-logout-btn"
                      onClick={handleLogout}
                    >
                      🚪 Logout
                    </button>

                  </div>

                )}

              </div>

            )}

            {!loggedInUser && (

              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
              >
                ✨ Create Account
              </Link>

            )}

            <a
              href="/#custom-order"
              className="menu-custom-btn"
              onClick={() => setMenuOpen(false)}
            >
              ✨ Start a Custom Order →
            </a>

          </div>

        </div>

      )}

    </>
  );
}

export default Navbar;