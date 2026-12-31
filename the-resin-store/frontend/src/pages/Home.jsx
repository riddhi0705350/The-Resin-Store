import "../index.css";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
function Home() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);

  // ================= LOAD BESTSELLER PRODUCTS =================

  useEffect(() => {
    const savedProducts = JSON.parse(
      localStorage.getItem("resin-products") || "[]"
    );

    const bestsellerProducts =
      savedProducts.filter(
        (product) => product.bestseller === true
      );

    setProducts(bestsellerProducts);
  }, []);

  // ================= ADD TO CART =================

  const handleAddToCart = (product) => {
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
      price: Number(product.price || 0),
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

  return (
    <div>

      {/* ================= NAVBAR ================= */}

      <Navbar />


      {/* ================= HERO ================= */}

      <section className="hero">

        <div className="hero-content">

          <p className="hero-eyebrow">
            ✨ HANDCRAFTED WITH LOVE
          </p>

          <h1>
            Beautiful Memories,
            <br />
            Made To Last.
          </h1>

          <p className="hero-text">
            Discover handcrafted resin creations,
            personalized gifts and beautiful pieces
            made especially for you.
          </p>

          <div className="hero-buttons">

            <Link
              to="/shop"
              className="shop-btn"
            >
              Shop Collection →
            </Link>

           <Link
  to="/custom-order"
  className="custom-btn"
>
  Customize Your Gift
</Link>

          </div>

          <div className="hero-trust">

            <span>✨ Handmade</span>
            <span>🎨 Customized</span>
            <span>🚚 Pan India Delivery</span>

          </div>

        </div>


        <div className="hero-visual">

          <div className="hero-image-card">

            <div className="hero-image-placeholder">

              <span>✨</span>

              <p>
                Your Beautiful
                <br />
                Resin Creation
              </p>

            </div>

          </div>

          <div className="hero-floating-card">
            💖 Made With Love
          </div>

          <div className="hero-sparkle sparkle-one">
            ✦
          </div>

          <div className="hero-sparkle sparkle-two">
            ✧
          </div>

        </div>

      </section>


      {/* ================= CATEGORIES ================= */}

      <section className="categories">

        <div className="categories-header">

          <p className="section-small">
            EXPLORE OUR COLLECTION
          </p>

          <h2>
            Shop By Category
          </h2>

          <p>
            Find something beautiful for every memory,
            occasion and special moment.
          </p>

        </div>


        <div className="category-grid">

          <Link
            to="/shop"
            className="category-card category-frame"
          >
            <div className="category-number">
              01
            </div>

            <div className="category-icon">
              🖼️
            </div>

            <div>

              <h3>
                Photo Frames
              </h3>

              <p>
                Preserve your favourite memories
              </p>

            </div>

            <span className="category-arrow">
              →
            </span>

          </Link>


          <Link
            to="/shop"
            className="category-card category-keychain"
          >
            <div className="category-number">
              02
            </div>

            <div className="category-icon">
              🔑
            </div>

            <div>

              <h3>
                Keychains
              </h3>

              <p>
                Carry a little memory everywhere
              </p>

            </div>

            <span className="category-arrow">
              →
            </span>

          </Link>


          <Link
            to="/shop"
            className="category-card category-clock"
          >
            <div className="category-number">
              03
            </div>

            <div className="category-icon">
              ⏰
            </div>

            <div>

              <h3>
                Resin Clocks
              </h3>

              <p>
                Make every moment beautiful
              </p>

            </div>

            <span className="category-arrow">
              →
            </span>

          </Link>


          <Link
            to="/shop"
            className="category-card category-coaster"
          >
            <div className="category-number">
              04
            </div>

            <div className="category-icon">
              ☕
            </div>

            <div>

              <h3>
                Coasters
              </h3>

              <p>
                Handmade details for your home
              </p>

            </div>

            <span className="category-arrow">
              →
            </span>

          </Link>


        <Link
  to="/custom-order"
  className="category-card category-custom"
>
            <div className="category-number">
              05
            </div>

            <div className="category-icon">
              ✨
            </div>

            <div>

              <h3>
                Custom Gifts
              </h3>

              <p>
                Designed specially for you
              </p>

            </div>

            <span className="category-arrow">
              →
            </span>

          </Link>

        </div>

      </section>


      {/* ================= BEST SELLERS ================= */}

      <section className="products">

        <p className="section-small">
          OUR FAVORITES
        </p>

        <h2>
          Best Sellers
        </h2>


        {products.length === 0 ? (

          <div className="shop-empty">

            <div className="shop-empty-icon">
              ✨
            </div>

            <h2>
              No Best Sellers Yet
            </h2>

            <p>
              Our best-selling creations will appear here soon.
            </p>

            <Link
              to="/shop"
              className="view-all"
            >
              View All Products →
            </Link>

          </div>

        ) : (

          <div className="product-grid">

            {products.map(
              (product) => (

                <div
                  className="product-card"
                  key={product.id}
                >

                  <Link
                    to={`/product/${product.id}`}
                    className="product-detail-link"
                  >

                    <div className="product-image">

                      <img
                        src={
                          product.image ||
                          "https://via.placeholder.com/500x500?text=Product"
                        }
                        alt={product.name}
                      />

                    </div>

                  </Link>


                  <div className="product-info">

                    <p className="product-category">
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


                    <div className="rating">
                      ⭐⭐⭐⭐⭐
                    </div>


                    <div className="product-bottom">

                      <span>

                        ₹
                        {Number(
                          product.price || 0
                        ).toLocaleString(
                          "en-IN"
                        )}

                      </span>


                      <button
                        type="button"
                        className="add-cart"
                        disabled={
                          product.stock !== undefined &&
                          Number(product.stock) <= 0
                        }
                        onClick={() =>
                          handleAddToCart(
                            product
                          )
                        }
                      >

                        {product.stock !== undefined &&
                        Number(product.stock) <= 0
                          ? "Out of Stock"
                          : "Add to Cart"}

                      </button>

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        )}


        {products.length > 0 && (

          <Link
            to="/shop"
            className="view-all"
          >
            View All Products →
          </Link>

        )}

      </section>


      {/* ================= WHY CHOOSE US ================= */}

      <section
        className="why-us"
        id="about"
      >

        <p className="section-small">
          WHY THE RESIN STORE
        </p>

        <h2>
          Made With Love, Made For You ❤️
        </h2>

        <p className="why-description">
          Every piece we create is handmade with care,
          attention to detail and lots of love.
        </p>

        <div className="why-grid">

          <div className="why-card">

            <div className="why-icon">
              ✨
            </div>

            <h3>
              Handmade With Love
            </h3>

            <p>
              Every product is carefully handcrafted
              especially for you.
            </p>

          </div>


          <div className="why-card">

            <div className="why-icon">
              🎨
            </div>

            <h3>
              Fully Customized
            </h3>

            <p>
              Choose your design, colors, photos
              and make your gift truly yours.
            </p>

          </div>


          <div className="why-card">

            <div className="why-icon">
              💎
            </div>

            <h3>
              Premium Quality
            </h3>

            <p>
              We focus on beautiful finishing
              and high-quality materials.
            </p>

          </div>


          <div className="why-card">

            <div className="why-icon">
              🚚
            </div>

            <h3>
              Pan India Delivery
            </h3>

            <p>
              Your favourite creations delivered
              safely across India.
            </p>

          </div>

        </div>

      </section>


      {/* ================= CUSTOM ORDER ================= */}

      <section
        className="custom-order"
        id="custom-order"
      >

        <div className="custom-content">

          <p className="section-small">
            MADE JUST FOR YOU
          </p>

          <h2>
            Have Something
            <br />
            Special In Mind? ✨
          </h2>

          <p>
            Turn your idea into a beautiful handmade
            creation. Tell us what you have in mind
            and we'll create it specially for you.
          </p>

         <Link
  to="/custom-order"
  className="custom-order-btn"
>
  Start Your Custom Order →
</Link>

        </div>


        <div className="custom-decoration">

          <div className="floating-card card-one">
            💖
          </div>

          <div className="floating-card card-two">
            ✨
          </div>

          <div className="floating-card card-three">
            🎁
          </div>

          <div className="custom-circle">
            Resin
            <br />
            Creations
          </div>

        </div>

      </section>


      {/* ================= REVIEWS ================= */}

      <section className="reviews">

        <p className="section-small">
          CUSTOMER LOVE
        </p>

        <h2>
          What Our Customers Say ❤️
        </h2>

        <div className="review-grid">

          <div className="review-card">

            <div className="review-stars">
              ⭐⭐⭐⭐⭐
            </div>

            <p>
              "The frame was absolutely beautiful!
              The finishing was perfect and it looked
              even better than I expected."
            </p>

            <div className="customer">

              <div className="customer-avatar">
                R
              </div>

              <div>

                <h4>
                  Riya
                </h4>

                <span>
                  Verified Customer
                </span>

              </div>

            </div>

          </div>


          <div className="review-card">

            <div className="review-stars">
              ⭐⭐⭐⭐⭐
            </div>

            <p>
              "I ordered a customized keychain and
              completely loved it. Packaging was also
              so cute!"
            </p>

            <div className="customer">

              <div className="customer-avatar">
                A
              </div>

              <div>

                <h4>
                  Ananya
                </h4>

                <span>
                  Verified Customer
                </span>

              </div>

            </div>

          </div>


          <div className="review-card">

            <div className="review-stars">
              ⭐⭐⭐⭐⭐
            </div>

            <p>
              "Such a beautiful handmade product.
              The team understood exactly what I wanted.
              Highly recommended!"
            </p>

            <div className="customer">

              <div className="customer-avatar">
                P
              </div>

              <div>

                <h4>
                  Priya
                </h4>

                <span>
                  Verified Customer
                </span>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= SOCIAL ================= */}

      <section className="social-section">

        <p className="section-small">
          FOLLOW OUR JOURNEY
        </p>

        <h2>
          Follow @TheResinStore ✨
        </h2>

        <p className="social-text">
          New creations, behind the scenes and
          lots of handmade love.
        </p>

        <button
          type="button"
          className="instagram-btn"
          onClick={() => {
            alert(
              "Instagram link will be added soon!"
            );
          }}
        >
          Follow Us on Instagram →
        </button>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="footer">

        <div className="footer-container">

          <div className="footer-brand">

            <h2>
              The Resin Store
            </h2>

            <p>
              Handmade creations made with
              love, memories and a little magic. ✨
            </p>

            <div className="social-icons">

              <a href="#">
                Instagram
              </a>

              <a href="#">
                WhatsApp
              </a>

            </div>

          </div>


          <div className="footer-column">

            <h3>
              Shop
            </h3>

            <Link to="/shop">
              All Products
            </Link>

            <Link to="/shop">
              Keychains
            </Link>

            <Link to="/shop">
              Photo Frames
            </Link>

            <Link to="/shop">
              Clocks
            </Link>

            <Link to="/shop">
              Coasters
            </Link>

          </div>


          <div className="footer-column">

            <h3>
              Help
            </h3>

            <a href="#">
              Contact Us
            </a>

            <a href="#">
              Shipping
            </a>

            <a href="#">
              Returns
            </a>

            <a href="#">
              FAQs
            </a>

          </div>


          <div className="footer-column">

            <h3>
              Quick Links
            </h3>

            <Link to="/orders">
              My Orders
            </Link>

            <a href="#custom-order">
              Custom Orders
            </a>

            <a href="#about">
              About Us
            </a>

            <Link to="/cart">
              Cart
            </Link>

          </div>

        </div>


        <div className="footer-bottom">

          <p>
            © 2026 The Resin Store.
            All rights reserved.
          </p>

          <div>

            <a href="#">
              Privacy Policy
            </a>

            <a href="#">
              Terms & Conditions
            </a>

          </div>

        </div>

      </footer>

    </div>
  );
}

export default Home;