import "../index.css";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth, useCart, useWishlist } from "../context/hooks";
import Navbar from "../components/Navbar";
import { buildWhatsAppUrl } from "../utils/whatsapp";
import { apiRequest, fetchProductsCached } from "../utils/api";
import { getDisplayPrice, getProductUnitPrice } from "../utils/pricing";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";
import { safeReadJSON } from "../utils/storage";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(() => {
    const cached = safeReadJSON("resin-products", []);
    return cached.find((item) => String(item.id) === String(id)) || null;
  });
  const [allProducts, setAllProducts] = useState(() =>
    safeReadJSON("resin-products", [])
  );
  const [loading, setLoading] = useState(!product);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [customColor, setCustomColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let cancelled = false;

    apiRequest(`/api/products/${encodeURIComponent(id)}`, { auth: false })
      .then((data) => {
        if (cancelled) return;
        const p = data.product;
        setProduct(p);
        setSelectedSize(
          p?.sizes?.[0] ||
            (p?.sizePricing ? Object.keys(p.sizePricing)[0] : "")
        );
        setSelectedColor(p?.colors?.[0] || "");
        setQuantity(1);
      })
      .catch(() => {
        if (cancelled) return;
        const cached = safeReadJSON("resin-products", []);
        const fallback = cached.find((item) => String(item.id) === String(id));
        if (fallback) {
          setProduct(fallback);
          setSelectedSize(
            fallback?.sizes?.[0] ||
              (fallback?.sizePricing ? Object.keys(fallback.sizePricing)[0] : "")
          );
          setSelectedColor(fallback?.colors?.[0] || "");
          setQuantity(1);
        } else {
          setProduct(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    fetchProductsCached().then((list) => {
      if (!cancelled) setAllProducts(list);
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="product-not-found">
          <div className="product-not-found-icon">✨</div>
          <h2>Loading product…</h2>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="product-not-found">
          <div className="product-not-found-icon">🔍</div>
          <h2>Product Not Found</h2>
          <p>Sorry, this product is no longer available.</p>
          <Link to="/shop" className="continue-shopping">
            ← Back to Shop
          </Link>
        </div>
      </>
    );
  }

  const hasStock = product.stock === undefined || Number(product.stock) > 0;
  const availableStock =
    product.stock === undefined ? 999 : Math.max(0, Number(product.stock));
  const numericQuantity = Number(quantity) > 0 ? Number(quantity) : 0;

  const activeSize =
    selectedSize ||
    product.sizes?.[0] ||
    (product.sizePricing ? Object.keys(product.sizePricing)[0] : "");

  const selectedSizeData = product.sizePricing?.[activeSize] || {};
  const bulkRates = selectedSizeData.bulkRates || product.bulkRates || {};

  const { basePrice: selectedPrice, unitPrice: currentPrice, bulkApplied } =
    getProductUnitPrice(product, activeSize, numericQuantity || 1);

  const totalPrice = currentPrice * numericQuantity;

  const quantityOptions = [
    { quantity: 1, label: "1 Piece", price: selectedPrice },
    Number(bulkRates[10]) > 0 && {
      quantity: 10,
      label: "10+ Pieces",
      price: Number(bulkRates[10]),
    },
    Number(bulkRates[50]) > 0 && {
      quantity: 50,
      label: "50+ Pieces",
      price: Number(bulkRates[50]),
    },
    Number(bulkRates[100]) > 0 && {
      quantity: 100,
      label: "100+ Pieces",
      price: Number(bulkRates[100]),
    },
    Number(bulkRates[200]) > 0 && {
      quantity: 200,
      label: "200+ Pieces",
      price: Number(bulkRates[200]),
    },
  ].filter(Boolean);

  const wishlistActive = isInWishlist(product.id);

  const handleWishlist = () => {
    const added = toggleWishlist({
      id: product.id,
      name: product.name,
      category: product.category,
      price: selectedPrice,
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

  const getFinalColor = () => {
    if (selectedColor === "__OTHER__") {
      return customColor.trim() ? `Custom: ${customColor.trim()}` : "";
    }
    return selectedColor;
  };

  const getCartProduct = () => ({
    id: product.id,
    name: product.name,
    category: product.category,
    price: currentPrice,
    originalPrice: selectedPrice,
    image: product.image,
    selectedSize: activeSize,
    selectedColor: getFinalColor(),
    quantity: numericQuantity || 1,
    bulkApplied,
  });

  const handleAddToCart = () => {
    if (!hasStock) {
      alert("This product is currently out of stock.");
      return;
    }
    if (selectedColor === "__OTHER__" && !customColor.trim()) {
      alert("Please type your preferred custom color.");
      return;
    }
    if (numericQuantity < 1) {
      alert("Please select a valid quantity.");
      return;
    }
    const ok = addToCart(getCartProduct());
    if (ok) alert("Product added to cart! 🛒");
  };

  const handleBuyNow = () => {
    if (!hasStock) {
      alert("This product is currently out of stock.");
      return;
    }
    if (selectedColor === "__OTHER__" && !customColor.trim()) {
      alert("Please type your preferred custom color.");
      return;
    }
    if (numericQuantity < 1) {
      alert("Please select a valid quantity.");
      return;
    }
    const ok = addToCart(getCartProduct());
    if (ok) navigate("/checkout");
  };

  const handleQuantitySelect = (qty) => {
    if (qty > availableStock) {
      alert(`Only ${availableStock} pieces are available.`);
      return;
    }
    setQuantity(qty);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert("Please login to submit a review.");
      navigate("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      const data = await apiRequest(
        `/api/products/${encodeURIComponent(product.id)}/reviews`,
        {
          method: "POST",
          body: { rating: Number(reviewRating), comment: reviewComment.trim() },
        }
      );
      setProduct(data.product);
      setReviewComment("");
      setReviewRating(5);
      alert("Thank you for your review! ⭐");
    } catch (err) {
      alert(err.message || "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const relatedProducts = allProducts
    .filter((p) => String(p.id) !== String(product.id))
    .sort(
      (a, b) =>
        Number(b.category === product.category) -
        Number(a.category === product.category)
    )
    .slice(0, 4);

  return (
    <div className="product-details-page">
      <Navbar />

      <section className="product-details">
        <div className="product-detail-image">
          {product.bestseller && (
            <span className="detail-badge">Bestseller 🔥</span>
          )}
          <button
            type="button"
            className={wishlistActive ? "detail-wishlist active" : "detail-wishlist"}
            onClick={handleWishlist}
          >
            {wishlistActive ? "❤️" : "♡"}
          </button>
          <img
            src={product.image || PRODUCT_PLACEHOLDER}
            alt={product.name}
          />
        </div>

        <div className="product-detail-info">
          <p className="product-detail-category">{product.category}</p>
          <h1>{product.name}</h1>

          <div className="detail-rating">
            ⭐⭐⭐⭐⭐ <span>{Number(product.rating || 5).toFixed(1)}</span>
            {product.reviews?.length > 0 && (
              <small>({product.reviews.length} review{product.reviews.length > 1 ? "s" : ""})</small>
            )}
          </div>

          <div className="detail-price-box">
            <span className="price-label">Price per piece</span>
            <h2 className="detail-price">
              ₹{currentPrice.toLocaleString("en-IN")}
            </h2>
            {bulkApplied && (
              <p className="bulk-applied-text">🎉 Bulk price applied!</p>
            )}
          </div>

          {product.stock !== undefined && (
            <p className="detail-stock">
              {hasStock ? `✓ ${availableStock} available` : "✕ Out of Stock"}
            </p>
          )}

          <div className="detail-description">
            <h3>Description</h3>
            <p>
              {product.description ||
                "Beautiful handmade resin product crafted with love."}
            </p>
          </div>

          {product.sizes?.length > 0 && (
            <div className="detail-option">
              <h3>Select Size</h3>
              <div className="option-buttons">
                {product.sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={
                      activeSize === size ? "option-btn selected" : "option-btn"
                    }
                    onClick={() => {
                      setSelectedSize(size);
                      setQuantity(1);
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* COLOR SELECTION WITH "OTHER" CUSTOM COLOR OPTION */}
          <div className="detail-option">
            <h3>Select Color</h3>
            <div className="color-buttons">
              {(product.colors || []).map((color) => (
                <button
                  type="button"
                  key={color}
                  className={
                    selectedColor === color ? "color-btn selected" : "color-btn"
                  }
                  onClick={() => setSelectedColor(color)}
                >
                  <span className="color-dot">●</span>
                  {color}
                </button>
              ))}

              <button
                type="button"
                className={
                  selectedColor === "__OTHER__"
                    ? "color-btn other-btn selected"
                    : "color-btn other-btn"
                }
                onClick={() => setSelectedColor("__OTHER__")}
              >
                <span className="color-dot">🎨</span>
                Other (Custom Color)
              </button>
            </div>

            {selectedColor === "__OTHER__" && (
              <div className="custom-color-box">
                <label htmlFor="custom-color-input">
                  Apna pasandida color / theme likhein:
                </label>
                <input
                  id="custom-color-input"
                  type="text"
                  placeholder="e.g. Lavender & Rose Gold, Emerald Marble, Pastel Pink..."
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="detail-option">
            <div className="quantity-section-header">
              <div>
                <p className="quantity-small-title">SELECT QUANTITY</p>
                <h3>Choose quantity to get your price</h3>
              </div>
            </div>

            <div className="quantity-price-grid">
              {quantityOptions.map((option) => (
                <button
                  type="button"
                  key={option.quantity}
                  className={
                    numericQuantity === option.quantity
                      ? "quantity-price-card active"
                      : "quantity-price-card"
                  }
                  onClick={() => handleQuantitySelect(option.quantity)}
                >
                  <strong>{option.label}</strong>
                  <span>₹{option.price.toLocaleString("en-IN")}</span>
                  <small>per piece</small>
                  {numericQuantity === option.quantity && (
                    <div className="selected-check">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="detail-option">
            <h3>Or choose your quantity</h3>
            <div className="quantity-box">
              <button
                type="button"
                onClick={() =>
                  setQuantity(Math.max(1, (Number(quantity) || 1) - 1))
                }
              >
                −
              </button>
              <input
                type="text"
                inputMode="numeric"
                className="quantity-input"
                value={quantity}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "") return setQuantity("");
                  if (!/^\d+$/.test(v)) return;
                  setQuantity(Math.min(availableStock, Number(v)));
                }}
                onBlur={() => {
                  if (quantity === "" || Number(quantity) < 1) setQuantity(1);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const next = (Number(quantity) || 0) + 1;
                  if (next > availableStock) {
                    alert(`Only ${availableStock} items available.`);
                    return;
                  }
                  setQuantity(next);
                }}
              >
                +
              </button>
            </div>
          </div>

          <div className="detail-total">
            <span>Total for {numericQuantity || 1} pc(s)</span>
            <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
          </div>

          <div className="detail-actions">
            <button
              type="button"
              className="add-cart-btn"
              disabled={!hasStock}
              onClick={handleAddToCart}
            >
              {hasStock ? "🛒 Add to Cart" : "Out of Stock"}
            </button>
            <button
              type="button"
              className="shop-btn"
              disabled={!hasStock}
              onClick={handleBuyNow}
            >
              ⚡ Buy Now
            </button>
          </div>

          <a
            href={buildWhatsAppUrl(
              `Hi Resinera! ✨ I'm interested in:\n• Product: ${product.name}` +
                `${activeSize ? `\n• Size: ${activeSize}` : ""}` +
                `${getFinalColor() ? `\n• Color: ${getFinalColor()}` : ""}` +
                `\n• Quantity: ${numericQuantity || 1} pc(s)\n• Est. Total: ₹${totalPrice.toLocaleString("en-IN")}`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-inline-btn"
          >
            💬 Chat on WhatsApp About This Product
          </a>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="product-reviews-section">
        <div className="product-reviews-card">
          <h2>Customer Reviews ({product.reviews?.length || 0})</h2>

          <form className="review-form" onSubmit={handleReviewSubmit}>
            <strong>Write a Review</strong>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
            >
              <option value={5}>★★★★★ (5 - Excellent)</option>
              <option value={4}>★★★★☆ (4 - Very Good)</option>
              <option value={3}>★★★☆☆ (3 - Good)</option>
              <option value={2}>★★☆☆☆ (2 - Fair)</option>
              <option value={1}>★☆☆☆☆ (1 - Needs Work)</option>
            </select>
            <textarea
              rows={3}
              placeholder="Share what you loved about this handmade piece..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
            <button
              type="submit"
              className="add-cart-btn"
              style={{ alignSelf: "flex-start", padding: "10px 20px" }}
              disabled={submittingReview}
            >
              {submittingReview ? "Submitting…" : "Submit Review"}
            </button>
          </form>

          <div className="review-list">
            {(product.reviews || []).length === 0 ? (
              <p style={{ color: "#77686a" }}>
                No reviews yet. Be the first to review this creation!
              </p>
            ) : (
              product.reviews.map((rev, idx) => (
                <div className="review-item" key={rev._id || idx}>
                  <div className="review-item-head">
                    <strong>{rev.userName}</strong>
                    <span>{"★".repeat(Math.max(1, Math.min(5, rev.rating || 5)))}</span>
                  </div>
                  {rev.comment && <p>{rev.comment}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="related-products-section">
          <h2>You May Also Like ✨</h2>
          <div className="related-grid">
            {relatedProducts.map((rel) => (
              <Link
                to={`/product/${rel.id}`}
                key={rel.id}
                className="related-card"
              >
                <img
                  src={rel.image || PRODUCT_PLACEHOLDER}
                  alt={rel.name}
                />
                <div className="related-card-body">
                  <strong>{rel.name}</strong>
                  <span>₹{getDisplayPrice(rel).toLocaleString("en-IN")}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductDetails;
