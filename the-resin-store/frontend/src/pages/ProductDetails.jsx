import "../index.css";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import Navbar from "../components/Navbar";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  // ================= GET PRODUCT =================

  const savedProducts = JSON.parse(
    localStorage.getItem("resin-products") || "[]"
  );

  const product = savedProducts.find(
    (item) => String(item.id) === String(id)
  );

  // ================= STATES =================

  const [selectedSize, setSelectedSize] = useState(
    product?.sizes?.[0] || ""
  );

  const [selectedColor, setSelectedColor] = useState(
    product?.colors?.[0] || ""
  );

  const [quantity, setQuantity] = useState(1);

  // ================= PRODUCT NOT FOUND =================

  if (!product) {
    return (
      <>
        <Navbar />

        <div className="product-not-found">
          <div className="product-not-found-icon">
            🔍
          </div>

          <h2>
            Product Not Found
          </h2>

          <p>
            Sorry, this product is no longer available.
          </p>

          <Link
            to="/shop"
            className="continue-shopping"
          >
            ← Back to Shop
          </Link>
        </div>
      </>
    );
  }

  // ================= STOCK =================

  const hasStock =
    product.stock === undefined ||
    Number(product.stock) > 0;

  const availableStock =
    product.stock === undefined
      ? 999
      : Number(product.stock);

  // ================= ACTUAL QUANTITY =================

  const numericQuantity =
    Number(quantity) > 0
      ? Number(quantity)
      : 0;

  // ================= SELECTED SIZE DATA =================

  const selectedSizeData =
    product.sizePricing?.[selectedSize] || {};

  // ================= NORMAL PRICE =================

  const selectedPrice =
    Number(selectedSizeData.price) ||
    Number(product.price || 0);

  // ================= BULK RATES =================

  const bulkRates =
    selectedSizeData.bulkRates ||
    product.bulkRates ||
    {};

  // ================= GET BULK PRICE =================

  const getBulkPrice = () => {

    if (
      numericQuantity >= 200 &&
      Number(bulkRates[200]) > 0
    ) {
      return Number(bulkRates[200]);
    }

    if (
      numericQuantity >= 100 &&
      Number(bulkRates[100]) > 0
    ) {
      return Number(bulkRates[100]);
    }

    if (
      numericQuantity >= 50 &&
      Number(bulkRates[50]) > 0
    ) {
      return Number(bulkRates[50]);
    }

    if (
      numericQuantity >= 10 &&
      Number(bulkRates[10]) > 0
    ) {
      return Number(bulkRates[10]);
    }

    return selectedPrice;
  };

  // ================= CURRENT PRICE =================

  const currentPrice =
    getBulkPrice();

  // ================= TOTAL =================

  const totalPrice =
    currentPrice * numericQuantity;

  // ================= BULK OPTIONS =================

  const quantityOptions = [
    {
      quantity: 1,
      label: "1 Piece",
      price: selectedPrice,
    },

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

  // ================= WISHLIST =================

  const wishlistActive =
    isInWishlist(product.id);

  const handleWishlist = () => {

    const added = toggleWishlist({
      id: product.id,
      name: product.name,
      category: product.category,
      price: selectedPrice,
      image: product.image,
      description:
        product.description || "",
      sizes:
        product.sizes || [],
      colors:
        product.colors || [],
      stock:
        product.stock,
      bestseller:
        product.bestseller || false,
    });

    if (added) {

      alert(
        `${product.name} added to your wishlist ❤️`
      );

    } else {

      alert(
        `${product.name} removed from your wishlist.`
      );

    }
  };

  // ================= CART PRODUCT =================

  const getCartProduct = () => {

    return {
      id: product.id,
      name: product.name,
      category: product.category,

      price:
        currentPrice,

      originalPrice:
        selectedPrice,

      image:
        product.image,

      selectedSize,
      selectedColor,

      quantity:
        numericQuantity || 1,

      bulkApplied:
        currentPrice !== selectedPrice,
    };
  };

  // ================= ADD TO CART =================

  const handleAddToCart = () => {

    if (!hasStock) {

      alert(
        "This product is currently out of stock."
      );

      return;
    }

    if (
      numericQuantity < 1
    ) {

      alert(
        "Please select a valid quantity."
      );

      return;
    }

    addToCart(
      getCartProduct()
    );

    alert(
      "Product added to cart! 🛒"
    );
  };

  // ================= BUY NOW =================

  const handleBuyNow = () => {

    if (!hasStock) {

      alert(
        "This product is currently out of stock."
      );

      return;
    }

    if (
      numericQuantity < 1
    ) {

      alert(
        "Please select a valid quantity."
      );

      return;
    }

    addToCart(
      getCartProduct()
    );

    navigate(
      "/checkout"
    );
  };

  // ================= SELECT QUANTITY =================

  const handleQuantitySelect = (
    selectedQuantity
  ) => {

    if (
      selectedQuantity >
      availableStock
    ) {

      alert(
        `Only ${availableStock} pieces are available.`
      );

      return;
    }

    setQuantity(
      selectedQuantity
    );
  };

  // ================= INPUT QUANTITY =================

  const handleQuantityInput = (
    event
  ) => {

    const value =
      event.target.value;

    // Empty field temporarily allowed
    if (
      value === ""
    ) {

      setQuantity(
        ""
      );

      return;
    }

    // Only numbers
    if (
      !/^\d+$/.test(value)
    ) {
      return;
    }

    const enteredQuantity =
      Number(value);

    if (
      enteredQuantity >
      availableStock
    ) {

      setQuantity(
        availableStock
      );

      return;
    }

    setQuantity(
      enteredQuantity
    );
  };

  // ================= QUANTITY INPUT BLUR =================

  const handleQuantityBlur = () => {

    if (
      Number(quantity) < 1 ||
      quantity === ""
    ) {

      setQuantity(
        1
      );

      return;
    }

    if (
      Number(quantity) >
      availableStock
    ) {

      setQuantity(
        availableStock
      );
    }
  };

  // ================= INCREASE QUANTITY =================

  const increaseQuantity = () => {

    const currentQuantity =
      Number(quantity) || 0;

    if (
      currentQuantity <
      availableStock
    ) {

      setQuantity(
        currentQuantity + 1
      );

    } else {

      alert(
        `Only ${availableStock} items available.`
      );

    }
  };

  // ================= DECREASE QUANTITY =================

  const decreaseQuantity = () => {

    const currentQuantity =
      Number(quantity) || 1;

    setQuantity(
      Math.max(
        1,
        currentQuantity - 1
      )
    );
  };

  return (
    <div className="product-details-page">

      <Navbar />

      <section className="product-details">

        {/* ================= IMAGE ================= */}

        <div className="product-detail-image">

          {product.bestseller && (

            <span className="detail-badge">
              Bestseller 🔥
            </span>

          )}

          <button
            type="button"
            className={
              wishlistActive
                ? "detail-wishlist active"
                : "detail-wishlist"
            }
            onClick={
              handleWishlist
            }
          >

            {wishlistActive
              ? "❤️"
              : "♡"}

          </button>

          <img
            src={
              product.image ||
              "https://via.placeholder.com/600x600?text=Product"
            }
            alt={
              product.name
            }
          />

        </div>

        {/* ================= PRODUCT INFO ================= */}

        <div className="product-detail-info">

          <p className="product-detail-category">
            {product.category}
          </p>

          <h1>
            {product.name}
          </h1>

          <div className="detail-rating">

            ⭐⭐⭐⭐⭐

            <span>
              5.0
            </span>

          </div>

          {/* ================= PRICE ================= */}

          <div className="detail-price-box">

            <span className="price-label">
              Price per piece
            </span>

            <h2 className="detail-price">

              ₹
              {currentPrice.toLocaleString(
                "en-IN"
              )}

            </h2>

            {currentPrice !==
              selectedPrice && (

              <p className="bulk-applied-text">
                🎉 Bulk price applied
              </p>

            )}

          </div>

          {/* ================= STOCK ================= */}

          {product.stock !==
            undefined && (

            <p className="detail-stock">

              {hasStock ? (

                <>
                  ✓ {availableStock} available
                </>

              ) : (

                <span>
                  ✕ Out of Stock
                </span>

              )}

            </p>

          )}

          {/* ================= DESCRIPTION ================= */}

          <div className="detail-description">

            <h3>
              Description
            </h3>

            <p>
              {product.description ||
                "Beautiful handmade resin product crafted with love."}
            </p>

          </div>

          {/* ================= SIZE ================= */}

          {product.sizes?.length > 0 && (

            <div className="detail-option">

              <h3>
                Select Size
              </h3>

              <div className="option-buttons">

                {product.sizes.map(
                  (size) => (

                    <button
                      type="button"
                      key={size}
                      className={
                        selectedSize ===
                        size
                          ? "option-btn selected"
                          : "option-btn"
                      }
                      onClick={() => {

                        setSelectedSize(
                          size
                        );

                        setQuantity(
                          1
                        );

                      }}
                    >

                      {size}

                    </button>

                  )
                )}

              </div>

            </div>

          )}

          {/* ================= COLOR ================= */}

          {product.colors?.length > 0 && (

            <div className="detail-option">

              <h3>
                Select Color
              </h3>

              <div className="color-buttons">

                {product.colors.map(
                  (color) => (

                    <button
                      type="button"
                      key={color}
                      className={
                        selectedColor ===
                        color
                          ? "color-btn selected"
                          : "color-btn"
                      }
                      onClick={() =>
                        setSelectedColor(
                          color
                        )
                      }
                    >

                      <span className="color-dot">
                        ●
                      </span>

                      {color}

                    </button>

                  )
                )}

              </div>

            </div>

          )}

          {/* ================= SELECT QUANTITY ================= */}

          <div className="detail-option">

            <div className="quantity-section-header">

              <div>

                <p className="quantity-small-title">
                  SELECT QUANTITY
                </p>

                <h3>
                  Choose quantity to get your price
                </h3>

              </div>

            </div>

            <div className="quantity-price-grid">

              {quantityOptions.map(
                (option) => (

                  <button
                    type="button"
                    key={
                      option.quantity
                    }
                    className={
                      numericQuantity ===
                      option.quantity
                        ? "quantity-price-card active"
                        : "quantity-price-card"
                    }
                    onClick={() =>
                      handleQuantitySelect(
                        option.quantity
                      )
                    }
                  >

                    <strong>
                      {option.label}
                    </strong>

                    <span>
                      ₹
                      {option.price.toLocaleString(
                        "en-IN"
                      )}
                    </span>

                    <small>
                      per piece
                    </small>

                    {numericQuantity ===
                      option.quantity && (

                      <div className="selected-check">
                        ✓
                      </div>

                    )}

                  </button>

                )
              )}

            </div>

          </div>

          {/* ================= CUSTOM QUANTITY ================= */}

          <div className="detail-option">

            <h3>
              Or choose your quantity
            </h3>

            <div className="quantity-box">

              <button
                type="button"
                onClick={
                  decreaseQuantity
                }
              >
                −
              </button>

              <input
                type="text"
                inputMode="numeric"
                value={quantity}
                onChange={
                  handleQuantityInput
                }
                onBlur={
                  handleQuantityBlur
                }
                className="quantity-input"
                aria-label="Quantity"
              />

              <button
                type="button"
                onClick={
                  increaseQuantity
                }
                disabled={
                  !hasStock
                }
              >
                +
              </button>

            </div>

          </div>

          {/* ================= BULK SUMMARY ================= */}

          <div className="selected-price-summary">

            <div>

              <span>
                Selected Quantity
              </span>

              <strong>

                {numericQuantity || 0} piece
                {numericQuantity > 1
                  ? "s"
                  : ""}

              </strong>

            </div>

            <div>

              <span>
                Price Per Piece
              </span>

              <strong>

                ₹
                {currentPrice.toLocaleString(
                  "en-IN"
                )}

              </strong>

            </div>

          </div>

          {/* ================= TOTAL ================= */}

          <div className="detail-total">

            <span>
              Total Amount
            </span>

            <strong>

              ₹
              {totalPrice.toLocaleString(
                "en-IN"
              )}

            </strong>

          </div>

          {/* ================= ACTION BUTTONS ================= */}

          <div className="detail-action-buttons">

            <button
              type="button"
              className="detail-add-cart"
              onClick={
                handleAddToCart
              }
              disabled={
                !hasStock
              }
            >

              🛒{" "}

              {hasStock
                ? "Add to Cart"
                : "Out of Stock"}

            </button>

            <button
              type="button"
              className="detail-buy-now"
              onClick={
                handleBuyNow
              }
              disabled={
                !hasStock
              }
            >

              ⚡ Buy Now

            </button>

          </div>

          {/* ================= WISHLIST ================= */}

          <button
            type="button"
            className={
              wishlistActive
                ? "detail-wishlist-btn active"
                : "detail-wishlist-btn"
            }
            onClick={
              handleWishlist
            }
          >

            {wishlistActive
              ? "❤️ Remove from Wishlist"
              : "♡ Add to Wishlist"}

          </button>

          <Link
            to="/shop"
            className="back-shop"
          >
            ← Continue Shopping
          </Link>

        </div>

      </section>

    </div>
  );
}

export default ProductDetails;