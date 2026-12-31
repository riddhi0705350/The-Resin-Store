import "../index.css";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

function Wishlist() {
  const {
    wishlist,
    removeFromWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  // ================= ADD TO CART =================

  const handleAddToCart = (product) => {
    if (
      product.stock !== undefined &&
      Number(product.stock) <= 0
    ) {
      alert("This product is currently out of stock.");
      return;
    }

    addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      image: product.image,
      selectedSize: product.sizes?.[0] || "",
      selectedColor: product.colors?.[0] || "",
      quantity: 1,
    });

    alert(`${product.name} added to cart! 🛒`);
  };

  return (
    <div className="wishlist-page">

      <Navbar />

      {/* ================= HEADER ================= */}

      <section className="wishlist-header">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          My Wishlist ❤️
        </h1>

        <p>
          Your favorite resin creations, saved in one place.
        </p>

      </section>

      {/* ================= WISHLIST ================= */}

      <section className="wishlist-container">

        {wishlist.length === 0 ? (

          <div className="wishlist-empty">

            <div className="wishlist-empty-icon">
              ♡
            </div>

            <h2>
              Your Wishlist is Empty
            </h2>

            <p>
              Save your favorite products and find them here later.
            </p>

            <Link
              to="/shop"
              className="continue-shopping"
            >
              Explore Products →
            </Link>

          </div>

        ) : (

          <div className="wishlist-grid">

            {wishlist.map((product) => (

              <div
                className="wishlist-card"
                key={product.id}
              >

                {/* PRODUCT IMAGE */}

                <Link
                  to={`/product/${product.id}`}
                  className="wishlist-image"
                >

                  <img
                    src={
                      product.image ||
                      "https://via.placeholder.com/500x500?text=Product"
                    }
                    alt={product.name}
                  />

                </Link>

                {/* PRODUCT INFORMATION */}

                <div className="wishlist-info">

                  <p>
                    {product.category || "Resin Product"}
                  </p>

                  <Link
                    to={`/product/${product.id}`}
                    className="product-name-link"
                  >

                    <h3>
                      {product.name}
                    </h3>

                  </Link>

                  {/* PRICE */}

                  <strong className="wishlist-price">

                    ₹
                    {Number(
                      product.price || 0
                    ).toLocaleString("en-IN")}

                  </strong>

                  {/* STOCK */}

                  {product.stock !== undefined && (

                    <p className="wishlist-stock">

                      {Number(product.stock) > 0
                        ? `✓ ${product.stock} available`
                        : "Out of Stock"}

                    </p>

                  )}

                  {/* ACTION BUTTONS */}

                  <div className="wishlist-actions">

                    <button
                      type="button"
                      className="wishlist-cart-btn"
                      disabled={
                        product.stock !== undefined &&
                        Number(product.stock) <= 0
                      }
                      onClick={() =>
                        handleAddToCart(product)
                      }
                    >

                      🛒{" "}

                      {product.stock !== undefined &&
                      Number(product.stock) <= 0
                        ? "Out of Stock"
                        : "Add to Cart"}

                    </button>

                    <button
                      type="button"
                      className="wishlist-remove-btn"
                      onClick={() =>
                        removeFromWishlist(product.id)
                      }
                    >
                      ♡ Remove
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default Wishlist;