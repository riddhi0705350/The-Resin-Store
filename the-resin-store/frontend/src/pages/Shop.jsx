import "../index.css";
import { useEffect, useState } from "react";
import {
  useLocation,
  Link,
  useNavigate,
} from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import Navbar from "../components/Navbar";

function Shop() {
  const { addToCart } = useCart();

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  const location = useLocation();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] =
    useState("All");
  const [sortOption, setSortOption] =
    useState("Featured");

  // ================= LOAD PRODUCTS =================

 useEffect(() => {
  const savedProducts = JSON.parse(
    localStorage.getItem("resin-products") || "[]"
  );

  setProducts(savedProducts);
}, []);
     
    

  // ================= SEARCH QUERY =================

  const searchParams = new URLSearchParams(
    location.search
  );

  const searchQuery =
    searchParams
      .get("search")
      ?.trim()
      .toLowerCase() || "";

  // ================= FILTER PRODUCTS =================

  const filteredProducts = products.filter(
    (product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        !searchQuery ||
        product.name
          ?.toLowerCase()
          .includes(searchQuery) ||
        product.category
          ?.toLowerCase()
          .includes(searchQuery) ||
        product.description
          ?.toLowerCase()
          .includes(searchQuery);

      return (
        matchesCategory &&
        matchesSearch
      );
    }
  );

  // ================= SORT PRODUCTS =================

  const sortedProducts = [
    ...filteredProducts,
  ].sort((a, b) => {
    if (
      sortOption ===
      "Price: Low to High"
    ) {
      return (
        Number(a.price) -
        Number(b.price)
      );
    }

    if (
      sortOption ===
      "Price: High to Low"
    ) {
      return (
        Number(b.price) -
        Number(a.price)
      );
    }

    if (
      sortOption === "Newest"
    ) {
      return (
        Number(b.id) -
        Number(a.id)
      );
    }

    if (
      sortOption === "Featured"
    ) {
      return (
        Number(Boolean(b.bestseller)) -
        Number(Boolean(a.bestseller))
      );
    }

    return 0;
  });

  // ================= ADD TO CART =================

  const handleAddToCart = (
    product
  ) => {
    if (
      product.stock !== undefined &&
      Number(product.stock) <= 0
    ) {
      alert(
        "This product is currently out of stock."
      );
      return;
    }

    addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      image: product.image,
      selectedSize:
        product.sizes?.[0] || "",
      selectedColor:
        product.colors?.[0] || "",
      quantity: 1,
    });

    alert(
      `${product.name} added to cart! 🛒`
    );
  };

  // ================= WISHLIST =================

  const handleWishlist = (
    e,
    product
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const added = toggleWishlist({
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      image: product.image,
      description:
        product.description || "",
      sizes: product.sizes || [],
      colors: product.colors || [],
      stock: product.stock,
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

  return (
    <div className="shop-page">

      <Navbar />

      {/* ================= HEADER ================= */}

      <section className="shop-header">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Shop Our Collection
        </h1>

        <p>
          Discover beautiful handmade and customized
          resin creations.
        </p>

        {searchQuery && (
          <p className="search-result-text">
            Search results for:{" "}
            <strong>
              "{searchQuery}"
            </strong>
          </p>
        )}

      </section>

      {/* ================= PRODUCTS ================= */}

      <section className="shop-products">

        <div className="shop-top">

          {/* CATEGORY FILTER */}

          <div className="categories-filter">

            {[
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
            ].map((category) => (

              <button
                type="button"
                key={category}
                className={`filter ${
                  selectedCategory === category
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setSelectedCategory(
                    category
                  )
                }
              >
                {category}
              </button>

            ))}

          </div>

          {/* SORT */}

          <select
            className="sort"
            value={sortOption}
            onChange={(e) =>
              setSortOption(
                e.target.value
              )
            }
          >

            <option value="Featured">
              Sort: Featured
            </option>

            <option value="Price: Low to High">
              Price: Low to High
            </option>

            <option value="Price: High to Low">
              Price: High to Low
            </option>

            <option value="Newest">
              Newest
            </option>

          </select>

        </div>

        {/* PRODUCT COUNT */}

        <div className="shop-result-count">

          <p>
            Showing{" "}
            <strong>
              {sortedProducts.length}
            </strong>{" "}
            product
            {sortedProducts.length !== 1
              ? "s"
              : ""}
          </p>

        </div>

        {/* PRODUCT GRID */}

        {sortedProducts.length === 0 ? (

          <div className="shop-empty">

            <div className="shop-empty-icon">
              📦
            </div>

            <h2>
              No Products Found
            </h2>

            <p>
              No products match your search or
              selected category.
            </p>

            <button
              type="button"
              className="continue-shopping"
              onClick={() => {
                setSelectedCategory("All");
                navigate("/shop");
              }}
            >
              View All Products →
            </button>

          </div>

        ) : (

          <div className="shop-grid">

            {sortedProducts.map(
              (product) => {

                const wishlistActive =
                  isInWishlist(
                    product.id
                  );

                return (

                  <div
                    className="shop-card"
                    key={product.id}
                  >

                    {/* PRODUCT IMAGE */}

                    <Link
                      to={`/product/${product.id}`}
                      className="product-detail-link"
                    >

                      <div className="shop-image">

                        {product.bestseller && (
                          <span className="badge">
                            Bestseller
                          </span>
                        )}

                        <button
                          type="button"
                          className={
                            wishlistActive
                              ? "wishlist active"
                              : "wishlist"
                          }
                          title={
                            wishlistActive
                              ? "Remove from Wishlist"
                              : "Add to Wishlist"
                          }
                          onClick={(e) =>
                            handleWishlist(
                              e,
                              product
                            )
                          }
                        >
                          {wishlistActive
                            ? "❤️"
                            : "♡"}
                        </button>

                        <img
                          src={
                            product.image ||
                            "https://via.placeholder.com/500x500?text=Product"
                          }
                          alt={product.name}
                        />

                      </div>

                    </Link>

                    {/* PRODUCT INFO */}

                    <div className="shop-info">

                      <p>
                        {product.category}
                      </p>

                      <Link
                        to={`/product/${product.id}`}
                        className="product-name-link"
                      >

                        <h3>
                          {product.name}
                        </h3>

                      </Link>

                      <div className="shop-rating">
                        ⭐⭐⭐⭐⭐
                      </div>

                      {product.description && (

                        <small>
                          {product.description}
                        </small>

                      )}

                      {/* SIZE */}

                      {product.sizes &&
                        product.sizes.length > 0 && (

                          <p className="product-options">

                            <strong>
                              Size:
                            </strong>{" "}

                            {product.sizes.join(", ")}

                          </p>

                        )}

                      {/* COLORS */}

                      {product.colors &&
                        product.colors.length > 0 && (

                          <p className="product-options">

                            <strong>
                              Colors:
                            </strong>{" "}

                            {product.colors.join(", ")}

                          </p>

                        )}

                      {/* STOCK */}

                      {product.stock !== undefined && (

                        <p className="product-stock">

                          {Number(product.stock) > 0 ? (

                            <>
                              ✓{" "}
                              {product.stock} available
                            </>

                          ) : (

                            <span>
                              Out of Stock
                            </span>

                          )}

                        </p>

                      )}

                      {/* PRICE + CART */}

                      <div className="shop-price">

                        <strong>
                          ₹
                          {Number(
                            product.price || 0
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                        <button
                          type="button"
                          className="add-cart-btn"
                          disabled={
                            product.stock !==
                              undefined &&
                            Number(
                              product.stock
                            ) <= 0
                          }
                          onClick={() =>
                            handleAddToCart(
                              product
                            )
                          }
                        >

                          <span>
                            🛒
                          </span>{" "}

                          {product.stock !==
                            undefined &&
                          Number(
                            product.stock
                          ) <= 0
                            ? "Out of Stock"
                            : "Add to Cart"}

                        </button>

                      </div>

                    </div>

                  </div>

                );
              }
            )}

          </div>

        )}

      </section>

    </div>
  );
}

export default Shop;