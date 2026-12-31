import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth, useCart, useWishlist } from "../context/hooks";

const MENU_CATEGORIES = [
  {
    group: "Resin Art & Decor",
    links: [
      { label: "Resin Photo Frames", category: "Frames" },
      { label: "Resin Clocks", category: "Clocks" },
      { label: "Resin Home Decor", category: "Home Decor" },
    ],
  },
  {
    group: "Resin Accessories",
    links: [
      { label: "Resin Keychains", category: "Keychains" },
      { label: "Resin Coasters", category: "Coasters" },
    ],
  },
  {
    group: "Gifting",
    links: [
      { label: "Customized Gifts", category: "Gifts" },
      { label: "Return Gifts", to: "/return-gift-builder" },
    ],
  },
  {
    group: "Pooja & Festive",
    links: [
      { label: "Resin Pooja Thali", category: "Pooja" },
      { label: "Shubh Labh", category: "Shubh Labh" },
      { label: "Tealight Holders", category: "Tealight Holders" },
    ],
  },
  {
    group: "Memory Preservation",
    links: [{ label: "Varmala Preservation", category: "Varmala" }],
  },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Customer-only auth (admin UI is strictly kept inside /admin)
  const { user: loggedInUser, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setSettingsOpen(false);
    setMenuOpen(false);
    alert("You have been logged out.");
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <>
      <div className="announcement-bar">
        <div className="announcement-track">
          <span>✨ Handmade with Love | Pan India Delivery Available</span>
          <span>
            🎁 Get 10% OFF on your first order — Use Coupon:{" "}
            <strong>FIRST10</strong> | 15% OFF ₹1,500+ with{" "}
            <strong>RESIN15</strong>
          </span>
          <span>✨ Handmade with Love | Pan India Delivery Available</span>
          <span>
            🎁 Get 10% OFF on your first order — Use Coupon:{" "}
            <strong>FIRST10</strong> | 15% OFF ₹1,500+ with{" "}
            <strong>RESIN15</strong>
          </span>
        </div>
      </div>

      <nav className="navbar">
        <button
          type="button"
          className="menu-button"
          onClick={() => setMenuOpen(true)}
          title="Menu"
          aria-label="Open menu"
        >
          ☰
        </button>

        <Link to="/" className="logo">
          Resinera
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/profile">👤 My Account</Link>
          <Link to="/custom-order">Custom Orders</Link>
          <Link to="/return-gift-builder" className="return-gift-nav-link">
            🎁 Return Gift Builder
          </Link>
          <Link to="/#about">About</Link>
        </div>

        <div className="nav-icons">
          <button
            type="button"
            className="nav-search"
            title="Search"
            aria-label="Search products"
            onClick={() => setSearchOpen(true)}
          >
            🔍
          </button>

          <Link to="/wishlist" className="nav-wishlist" title="Wishlist">
            ♡
            {wishlistCount > 0 && (
              <span className="wishlist-count">{wishlistCount}</span>
            )}
          </Link>

          {loggedInUser ? (
            <Link to="/profile" className="nav-user" title="My Account">
              👤 {loggedInUser.name}
            </Link>
          ) : (
            <Link to="/login" className="nav-login">
              Login
            </Link>
          )}

          <Link to="/cart" className="nav-cart" title="Cart">
            🛒
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>
        </div>
      </nav>

      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="search-close"
              onClick={() => setSearchOpen(false)}
            >
              ×
            </button>
            <p className="section-small">SEARCH RESINERA</p>
            <h2>What are you looking for? 🔍</h2>
            <form className="search-form" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search frames, keychains, clocks, Diwali gifts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button type="submit" className="search-submit-btn">
                Search
              </button>
            </form>
          </div>
        </div>
      )}

      {menuOpen && (
        <div className="menu-overlay" onClick={() => setMenuOpen(false)}>
          <div className="side-menu" onClick={(e) => e.stopPropagation()}>
            <div className="side-menu-header">
              <h2>Resinera</h2>
              <button
                type="button"
                className="close-menu"
                onClick={() => setMenuOpen(false)}
              >
                ×
              </button>
            </div>

            {loggedInUser ? (
              <div className="menu-user-box">
                <div className="menu-user-icon">👤</div>
                <div>
                  <strong>{loggedInUser.name}</strong>
                  <p>{loggedInUser.email}</p>
                </div>
              </div>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                👤 Login / Signup
              </Link>
            )}

            <Link to="/" onClick={() => setMenuOpen(false)}>
              🏠 Home
            </Link>
            <Link to="/shop" onClick={() => setMenuOpen(false)}>
              🛍️ All Products
            </Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)}>
              👤 My Account
            </Link>
            <Link to="/wishlist" onClick={() => setMenuOpen(false)}>
              ♡ My Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ""}
            </Link>
            <Link
              to="/return-gift-builder"
              className="menu-return-gift-btn"
              onClick={() => setMenuOpen(false)}
            >
              🎁 Build Your Return Gift
            </Link>

            <div className="menu-category">
              <button
                type="button"
                className="category-menu-title"
                onClick={() => setCategoryOpen(!categoryOpen)}
              >
                <span>🛍️ Categories</span>
                <span>{categoryOpen ? "−" : "+"}</span>
              </button>

              {categoryOpen && (
                <div className="category-menu-list">
                  {MENU_CATEGORIES.map((section) => (
                    <div key={section.group}>
                      <p>{section.group}</p>
                      {section.links.map((item) => (
                        <Link
                          key={item.label}
                          to={
                            item.to ||
                            `/shop?category=${encodeURIComponent(item.category)}`
                          }
                          onClick={() => setMenuOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link to="/orders" onClick={() => setMenuOpen(false)}>
              📦 My Orders
            </Link>
            <Link to="/cart" onClick={() => setMenuOpen(false)}>
              🛒 My Cart
            </Link>
            <Link to="/custom-order" onClick={() => setMenuOpen(false)}>
              ✨ Custom Orders
            </Link>
            <Link to="/#about" onClick={() => setMenuOpen(false)}>
              ℹ️ About Us
            </Link>

            {loggedInUser && (
              <div className="menu-settings">
                <button
                  type="button"
                  className="settings-menu-title"
                  onClick={() => setSettingsOpen(!settingsOpen)}
                >
                  <span>⚙️ Settings</span>
                  <span>{settingsOpen ? "−" : "+"}</span>
                </button>

                {settingsOpen && (
                  <div className="settings-menu-list">
                    <div className="settings-user-info">
                      <strong>{loggedInUser.name}</strong>
                      <p>{loggedInUser.email}</p>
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
                      type="button"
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
              <Link to="/signup" onClick={() => setMenuOpen(false)}>
                ✨ Create Account
              </Link>
            )}

            <Link
              to="/custom-order"
              className="menu-custom-btn"
              onClick={() => setMenuOpen(false)}
            >
              ✨ Start a Custom Order →
            </Link>

            <Link
              to="/return-gift-builder"
              className="menu-custom-btn return-gift-menu-btn"
              onClick={() => setMenuOpen(false)}
            >
              🎁 Build Your Return Gift →
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
