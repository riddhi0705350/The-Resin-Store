import "../index.css";
import { useEffect, useMemo, useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useCart, useWishlist } from "../context/hooks";
import Navbar from "../components/Navbar";
import { fetchProductsCached } from "../utils/api";
import { getDisplayPrice } from "../utils/pricing";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

const CATEGORIES = [
  "All",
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

function Shop() {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const searchQuery = searchParams.get("search")?.trim().toLowerCase() || "";
  const urlCategory = searchParams.get("category")?.trim() || "All";

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sortOption, setSortOption] = useState("Featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Sync URL ?category= changes
  const activeCategory = urlCategory !== "All" ? urlCategory : selectedCategory;

  useEffect(() => {
    let cancelled = false;
    fetchProductsCached().then((list) => {
      if (!cancelled) {
        setProducts(Array.isArray(list) ? list : []);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const sortedProducts = useMemo(() => {
    const minimumPrice = minPrice === "" ? 0 : Number(minPrice);
    const maximumPrice = maxPrice === "" ? Infinity : Number(maxPrice);

    const filtered = products.filter((product) => {
      const category = String(product?.category || "");
      const name = String(product?.name || "").toLowerCase();
      const description = String(product?.description || "").toLowerCase();
      const tags = Array.isArray(product?.tags)
        ? product.tags.join(" ").toLowerCase()
        : "";
      const productPrice = getDisplayPrice(product);

      const matchesCategory =
        activeCategory === "All" ||
        category.toLowerCase() === activeCategory.toLowerCase();

      const matchesSearch =
        !searchQuery ||
        name.includes(searchQuery) ||
        category.toLowerCase().includes(searchQuery) ||
        description.includes(searchQuery) ||
        tags.includes(searchQuery);

      const matchesPrice =
        productPrice >= minimumPrice && productPrice <= maximumPrice;

      return matchesCategory && matchesSearch && matchesPrice;
    });

    return [...filtered].sort((a, b) => {
      const priceA = getDisplayPrice(a);
      const priceB = getDisplayPrice(b);

      if (sortOption === "Price: Low to High") return priceA - priceB;
      if (sortOption === "Price: High to Low") return priceB - priceA;
      if (sortOption === "Newest") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }

      const bestDiff =
        Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller));
      return bestDiff !== 0 ? bestDiff : priceA - priceB;
    });
  }, [products, activeCategory, sortOption, minPrice, maxPrice, searchQuery]);

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    const params = new URLSearchParams(location.search);
    if (category === "All") {
      params.delete("category");
    } else {
      params.set("category", category);
    }
    const qs = params.toString();
    navigate(qs ? `/shop?${qs}` : "/shop", { replace: true });
  };

  const handleAddToCart = (product) => {
    if (
      product.stock !== undefined &&
      product.stock !== null &&
      Number(product.stock) <= 0
    ) {
      alert("This product is currently out of stock.");
      return;
    }

    const price = getDisplayPrice(product);
    const ok = addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price,
      image: product.image,
      selectedSize:
        product.sizes?.[0] ||
        (product.sizePricing ? Object.keys(product.sizePricing)[0] : ""),
      selectedColor: product.colors?.[0] || "",
      quantity: 1,
    });

    if (ok) {
      alert(`${product.name} added to cart! 🛒`);
    }
  };

  const handleWishlist = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    const added = toggleWishlist({
      id: product.id,
      name: product.name,
      category: product.category,
      price: getDisplayPrice(product),
      image: product.image,
      description: product.description || "",
      sizes: product.sizes || [],
      colors: product.colors || [],
      sizePricing: product.sizePricing || {},
      stock: product.stock,
      bestseller: product.bestseller || false,
    });

    alert(
      added
        ? `${product.name} added to your wishlist ❤️`
        : `${product.name} removed from your wishlist.`
    );
  };

  const clearFilters = () => {
    setSelectedCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setSortOption("Featured");
    navigate("/shop", { replace: true });
  };

  const hasActiveFilters =
    activeCategory !== "All" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    searchQuery !== "";

  return (
    <div className="shop-page">
      <Navbar />

      <section className="shop-header">
        <div className="shop-header-content">
          <p className="section-small">RESINERA</p>
          <h1>Shop Our Collection</h1>
          <p className="shop-header-description">
            Discover beautiful handmade and customized resin creations made with
            love.
          </p>
          {searchQuery && (
            <div className="shop-search-result">
              Search results for <strong>"{searchQuery}"</strong>
            </div>
          )}
        </div>
      </section>

      <section className="shop-products">
        <div className="shop-toolbar">
          <div className="shop-toolbar-left">
            <button
              type="button"
              className="mobile-filter-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              ☰ Filters
            </button>
            <span className="shop-total">
              <strong>{sortedProducts.length}</strong> products
            </span>
          </div>

          <div className="shop-toolbar-right">
            <label className="sort-label">Sort by</label>
            <select
              className="sort"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="Featured">Featured</option>
              <option value="Price: Low to High">Price: Low to High</option>
              <option value="Price: High to Low">Price: High to Low</option>
              <option value="Newest">Newest</option>
            </select>
          </div>
        </div>

        <div
          className={
            showFilters ? "shop-filter-panel open" : "shop-filter-panel"
          }
        >
          <div className="shop-filter-section">
            <div className="shop-filter-title">Categories</div>
            <div className="categories-filter">
              {CATEGORIES.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory.toLowerCase() === category.toLowerCase()
                      ? "filter active"
                      : "filter"
                  }
                  onClick={() => handleSelectCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="shop-price-filter">
            <div className="shop-filter-title">Price Range</div>
            <div className="price-inputs">
              <div className="price-input-wrap">
                <span>₹</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <span className="price-dash">—</span>
              <div className="price-input-wrap">
                <span>₹</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="clear-shop-filters"
              onClick={clearFilters}
            >
              Clear All
            </button>
          )}
        </div>

        <div className="shop-result-count">
          <p>
            Showing <strong>{sortedProducts.length}</strong> product
            {sortedProducts.length !== 1 ? "s" : ""}
            {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
          </p>
        </div>

        {sortedProducts.length === 0 ? (
          <div className="shop-empty">
            <div className="shop-empty-icon">🎁</div>
            <h2>No Products Found</h2>
            <p>We couldn't find products matching your current filters.</p>
            <button
              type="button"
              className="continue-shopping"
              onClick={clearFilters}
            >
              View All Products →
            </button>
          </div>
        ) : (
          <div className="shop-grid">
            {sortedProducts.map((product) => {
              const wishlistActive = isInWishlist(product.id);
              const productPrice = getDisplayPrice(product);
              const outOfStock =
                product.stock !== undefined &&
                product.stock !== null &&
                Number(product.stock) <= 0;

              return (
                <article className="shop-card" key={product.id || product.name}>
                  <Link
                    to={`/product/${product.id}`}
                    className="product-detail-link"
                  >
                    <div className="shop-image">
                      {product.bestseller && (
                        <span className="badge">Bestseller</span>
                      )}
                      {outOfStock && (
                        <span className="stock-badge">Out of Stock</span>
                      )}
                      <button
                        type="button"
                        className={wishlistActive ? "wishlist active" : "wishlist"}
                        title={
                          wishlistActive
                            ? "Remove from Wishlist"
                            : "Add to Wishlist"
                        }
                        onClick={(e) => handleWishlist(e, product)}
                      >
                        {wishlistActive ? "❤️" : "♡"}
                      </button>
                      <img
                        src={product.image || PRODUCT_PLACEHOLDER}
                        alt={product.name}
                        loading="lazy"
                      />
                    </div>
                  </Link>

                  <div className="shop-info">
                    <p className="shop-category">
                      {product.category || "Resin Handmade"}
                    </p>
                    <Link
                      to={`/product/${product.id}`}
                      className="product-name-link"
                    >
                      <h3>{product.name}</h3>
                    </Link>
                    <div className="shop-rating">
                      <span>★★★★★</span>
                      <small>
                        {Number(product.rating || 5).toFixed(1)}
                        {product.reviews?.length
                          ? ` (${product.reviews.length})`
                          : " • Handmade"}
                      </small>
                    </div>
                    <div className="shop-price">
                      <div className="shop-price-value">
                        <span className="shop-price-label">Starting from</span>
                        <strong>₹{productPrice.toLocaleString("en-IN")}</strong>
                      </div>
                      <button
                        type="button"
                        className={
                          outOfStock ? "add-cart-btn disabled" : "add-cart-btn"
                        }
                        disabled={outOfStock}
                        onClick={() => handleAddToCart(product)}
                      >
                        {outOfStock ? "Out of Stock" : "🛒 Add to Cart"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Shop;
