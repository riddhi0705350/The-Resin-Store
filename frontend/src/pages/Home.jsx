import "../index.css";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { buildWhatsAppUrl, WHATSAPP_DISPLAY } from "../utils/whatsapp";
import { useCart } from "../context/hooks";
import { fetchProductsCached } from "../utils/api";
import { getDisplayPrice } from "../utils/pricing";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

function Home() {
  const { addToCart } = useCart();
  const location = useLocation();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetchProductsCached().then((allProducts) => {
      if (cancelled) return;
      const bestsellers = allProducts.filter((p) => p.bestseller === true);
      setProducts(bestsellers.length > 0 ? bestsellers : allProducts.slice(0, 4));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace("#", ""));
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash]);

  const handleAddToCart = (product) => {
    if (product.stock !== undefined && Number(product.stock) <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    const displayPrice = getDisplayPrice(product);
    const ok = addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price: displayPrice,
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

  return (
    <div className="home-page">
      <Navbar />

      {/* HERO */}
      <section className="home-hero">
        <div className="hero-moving-bg" aria-hidden="true">
          <div className="hero-ambient-blob blob-1" />
          <div className="hero-ambient-blob blob-2" />
          <div className="hero-ambient-blob blob-3" />
        </div>

        <div className="home-hero-content">
          <span className="home-hero-badge">✨ HANDCRAFTED WITH LOVE</span>
          <h1>
            Beautiful Memories,
            <br />
            <span>Made To Last.</span>
          </h1>
          <p className="home-hero-text">
            Discover handcrafted resin creations, personalized gifts and
            beautiful pieces made especially for you.
          </p>

          <div className="home-hero-buttons">
            <Link to="/shop" className="home-primary-btn">
              Shop Collection <span>→</span>
            </Link>
            <Link to="/return-gift-builder" className="home-secondary-btn">
              🎁 Build Return Gifts
            </Link>
          </div>

          <p className="home-hero-note">
            Return gifts starting from ₹85 • MOQ 10 pcs • Use FIRST10 for 10% OFF
          </p>

          <div className="home-trust-row">
            <span><b>✦</b> Handmade</span>
            <span><b>✦</b> Customized</span>
            <span><b>✦</b> Pan India Delivery</span>
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="hero-main-card">
            <div className="hero-card-inner">
              <div className="hero-card-shape shape-one" />
              <div className="hero-card-shape shape-two" />
              <div className="hero-card-content">
                <span>WELCOME TO</span>
                <strong>RESINERA</strong>
                <small>Handmade • Personalized • Beautiful</small>
              </div>
            </div>
          </div>

          <div className="hero-floating-card hero-floating-one">
            <span>💖</span>
            <div>
              <strong>Made With Love</strong>
              <small>For every special moment</small>
            </div>
          </div>

          <div className="hero-floating-card hero-floating-two">
            ✨ Resin AI Helper
          </div>

          <span className="hero-sparkle home-sparkle-one">✦</span>
          <span className="hero-sparkle home-sparkle-two">✧</span>
          <span className="hero-sparkle home-sparkle-three">✦</span>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="home-trust-strip">
        <div className="home-trust-item">
          <div>✨</div>
          <div>
            <strong>Handmade</strong>
            <span>Made with care</span>
          </div>
        </div>
        <div className="home-trust-item">
          <div>🎨</div>
          <div>
            <strong>Customized</strong>
            <span>Made just for you</span>
          </div>
        </div>
        <div className="home-trust-item">
          <div>🎁</div>
          <div>
            <strong>Return Gifts</strong>
            <span>Bulk orders available</span>
          </div>
        </div>
        <div className="home-trust-item">
          <div>🚚</div>
          <div>
            <strong>Pan India</strong>
            <span>Free above ₹999</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="home-categories">
        <div className="home-section-heading">
          <span>EXPLORE OUR COLLECTION</span>
          <h2>Shop By Category</h2>
          <p>
            Find something beautiful for every memory, occasion and special
            moment.
          </p>
        </div>

        <div className="home-category-grid">
          <Link to="/shop?category=Frames" className="home-category-card category-frame">
            <span className="home-category-number">01</span>
            <div className="home-category-icon">🖼️</div>
            <div className="home-category-info">
              <h3>Photo Frames</h3>
              <p>Preserve your favourite memories</p>
            </div>
            <span className="home-category-arrow">→</span>
          </Link>

          <Link to="/shop?category=Keychains" className="home-category-card category-keychain">
            <span className="home-category-number">02</span>
            <div className="home-category-icon">🔑</div>
            <div className="home-category-info">
              <h3>Keychains</h3>
              <p>Carry a little memory everywhere</p>
            </div>
            <span className="home-category-arrow">→</span>
          </Link>

          <Link to="/shop?category=Clocks" className="home-category-card category-clock">
            <span className="home-category-number">03</span>
            <div className="home-category-icon">⏰</div>
            <div className="home-category-info">
              <h3>Resin Clocks</h3>
              <p>Make every moment beautiful</p>
            </div>
            <span className="home-category-arrow">→</span>
          </Link>

          <Link to="/shop?category=Coasters" className="home-category-card category-coaster">
            <span className="home-category-number">04</span>
            <div className="home-category-icon">☕</div>
            <div className="home-category-info">
              <h3>Coasters</h3>
              <p>Handmade details for your home</p>
            </div>
            <span className="home-category-arrow">→</span>
          </Link>

          <Link to="/custom-order" className="home-category-card category-custom">
            <span className="home-category-number">05</span>
            <div className="home-category-icon">✨</div>
            <div className="home-category-info">
              <h3>Custom Gifts</h3>
              <p>Designed specially for you</p>
            </div>
            <span className="home-category-arrow">→</span>
          </Link>

          <Link to="/return-gift-builder" className="home-category-card category-return">
            <span className="home-category-number">06</span>
            <div className="home-category-icon">🎁</div>
            <div className="home-category-info">
              <h3>Return Gifts</h3>
              <p>Find gifts for your special occasion</p>
            </div>
            <span className="home-category-arrow">→</span>
          </Link>
        </div>
      </section>

      {/* RETURN GIFT BANNER */}
      <section className="home-return-banner">
        <div className="home-return-content">
          <span className="home-return-tag">🎁 RETURN GIFTS MADE EASY</span>
          <h2>
            Planning an Event?
            <br />
            <span>We've Got Your Gifts Covered.</span>
          </h2>
          <p>
            Tell us your occasion, quantity and budget. Let our AI-assisted
            builder match suitable handmade return gifts with wholesale tier
            pricing in seconds.
          </p>
          <Link to="/return-gift-builder" className="home-return-btn">
            Build Your Return Gift <span>→</span>
          </Link>
        </div>

        <div className="home-return-visual">
          <div className="return-circle circle-one">✨</div>
          <div className="return-circle circle-two">🎁</div>
          <div className="return-circle circle-three">💖</div>
          <div className="return-center">
            <span>HANDMADE</span>
            <strong>WITH LOVE</strong>
            <small>for your special day</small>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="home-products">
        <div className="home-section-heading home-products-heading">
          <span>OUR FAVORITES</span>
          <h2>Best Sellers</h2>
          <p>Loved by our customers and made with lots of love.</p>
        </div>

        {products.length === 0 ? (
          <div className="home-empty-products">
            <div className="home-empty-icon">✨</div>
            <h3>Loading Our Creations…</h3>
            <p>Explore the full collection to browse all handmade pieces.</p>
            <Link to="/shop" className="home-outline-btn">
              Explore All Products →
            </Link>
          </div>
        ) : (
          <div className="home-product-grid">
            {products.slice(0, 4).map((product) => {
              const displayPrice = getDisplayPrice(product);
              const outOfStock =
                product.stock !== undefined && Number(product.stock) <= 0;

              return (
                <article className="home-product-card" key={product.id}>
                  <Link
                    to={`/product/${product.id}`}
                    className="home-product-image-link"
                  >
                    <div className="home-product-image">
                      <img
                        src={product.image || PRODUCT_PLACEHOLDER}
                        alt={product.name}
                      />
                      {product.bestseller && (
                        <span className="home-product-badge">Bestseller</span>
                      )}
                    </div>
                  </Link>

                  <div className="home-product-info">
                    <span className="home-product-category">
                      {product.category || "Resin Handmade"}
                    </span>
                    <Link
                      to={`/product/${product.id}`}
                      className="home-product-name"
                    >
                      <h3>{product.name}</h3>
                    </Link>
                    <div className="home-product-rating">
                      <span>★★★★★</span>
                      <small>{Number(product.rating || 5).toFixed(1)}</small>
                    </div>
                    <div className="home-product-bottom">
                      <div>
                        <span className="home-product-price">
                          ₹{displayPrice.toLocaleString("en-IN")}
                        </span>
                        <small>onwards</small>
                      </div>
                      <button
                        type="button"
                        className="home-add-cart"
                        disabled={outOfStock}
                        onClick={() => handleAddToCart(product)}
                      >
                        {outOfStock ? "Out of Stock" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {products.length > 0 && (
          <div className="home-view-all-wrap">
            <Link to="/shop" className="home-outline-btn">
              View All Products →
            </Link>
          </div>
        )}
      </section>

      {/* WHY US / ABOUT */}
      <section className="home-why" id="about">
        <div className="home-section-heading">
          <span>WHY RESINERA</span>
          <h2>
            Made With Love,
            <br />
            Made For You ❤️
          </h2>
          <p>
            Every piece is handmade with care, attention to detail and lots of
            love.
          </p>
        </div>

        <div className="home-why-grid">
          <div className="home-why-card">
            <div className="home-why-icon">✨</div>
            <h3>Handmade With Love</h3>
            <p>Every product is carefully handcrafted especially for you.</p>
          </div>
          <div className="home-why-card">
            <div className="home-why-icon">🎨</div>
            <h3>Fully Customized</h3>
            <p>
              Choose your design, colours, photos and make your gift truly
              yours.
            </p>
          </div>
          <div className="home-why-card">
            <div className="home-why-icon">💎</div>
            <h3>Premium Quality</h3>
            <p>Beautiful finishing and carefully selected materials.</p>
          </div>
          <div className="home-why-card">
            <div className="home-why-icon">🚚</div>
            <h3>Pan India Delivery</h3>
            <p>Your favourite creations delivered safely across India.</p>
          </div>
        </div>
      </section>

      {/* CUSTOM ORDER */}
      <section className="home-custom-section" id="custom-order">
        <div className="home-custom-content">
          <span>MADE JUST FOR YOU</span>
          <h2>
            Have Something
            <br />
            Special In Mind? ✨
          </h2>
          <p>
            Turn your idea into a beautiful handmade creation. Use our AI idea
            helper to describe your dream piece and we'll bring it to life.
          </p>
          <div className="home-custom-buttons">
            <Link to="/custom-order" className="home-custom-primary">
              Start Custom Order <span>→</span>
            </Link>
            <Link to="/return-gift-builder" className="home-custom-secondary">
              🎁 Return Gifts
            </Link>
          </div>
        </div>

        <div className="home-custom-art">
          <div className="custom-art-card art-card-one">💖</div>
          <div className="custom-art-card art-card-two">✨</div>
          <div className="custom-art-card art-card-three">🎁</div>
          <div className="custom-art-center">
            <span>CRAFTED BY</span>
            <strong>RESINERA</strong>
            <small>Made for you</small>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="home-reviews">
        <div className="home-section-heading">
          <span>CUSTOMER LOVE</span>
          <h2>What Our Customers Say ❤️</h2>
        </div>

        <div className="home-review-grid">
          <div className="home-review-card">
            <div className="home-review-stars">★★★★★</div>
            <p>
              "The frame was absolutely beautiful! The finishing was perfect
              and it looked even better than I expected."
            </p>
            <div className="home-customer">
              <div>R</div>
              <section>
                <strong>Riya</strong>
                <span>Verified Customer</span>
              </section>
            </div>
          </div>

          <div className="home-review-card">
            <div className="home-review-stars">★★★★★</div>
            <p>
              "I ordered customized keychains for our event and completely loved
              them. Packaging was also so cute!"
            </p>
            <div className="home-customer">
              <div>A</div>
              <section>
                <strong>Ananya</strong>
                <span>Verified Customer</span>
              </section>
            </div>
          </div>

          <div className="home-review-card">
            <div className="home-review-stars">★★★★★</div>
            <p>
              "Such a beautiful handmade product. The team understood exactly
              what I wanted."
            </p>
            <div className="home-customer">
              <div>P</div>
              <section>
                <strong>Priya</strong>
                <span>Verified Customer</span>
              </section>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="home-footer-container">
          <div className="home-footer-brand">
            <h2>Resinera</h2>
            <p>
              Handmade creations made with love, memories and a little magic. ✨
            </p>
            <div className="home-footer-socials">
              <Link to="/shop">Collection</Link>
              <a
                href={buildWhatsAppUrl("Hi Resinera! I would like to enquire about your products.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>

          <div className="home-footer-column">
            <h3>Shop</h3>
            <Link to="/shop">All Products</Link>
            <Link to="/shop?category=Keychains">Keychains</Link>
            <Link to="/shop?category=Frames">Photo Frames</Link>
            <Link to="/shop?category=Clocks">Clocks</Link>
            <Link to="/shop?category=Coasters">Coasters</Link>
          </div>

          <div className="home-footer-column">
            <h3>Specialties</h3>
            <Link to="/shop?category=Pooja">Pooja Thalis</Link>
            <Link to="/shop?category=Shubh%20Labh">Shubh Labh</Link>
            <Link to="/shop?category=Varmala">Varmala Preservation</Link>
            <Link to="/shop?category=Tealight%20Holders">Tealight Holders</Link>
          </div>

          <div className="home-footer-column">
            <h3>Quick Links</h3>
            <Link to="/orders">My Orders</Link>
            <Link to="/custom-order">Custom Orders</Link>
            <Link to="/return-gift-builder">Return Gift Builder</Link>
            <Link to="/cart">Cart</Link>
          </div>
        </div>

        <div className="home-footer-bottom">
          <p>© 2026 Resinera. All rights reserved.</p>
          <div>
            <Link to="/shop">Privacy Policy</Link>
            <Link to="/custom-order">Terms & Conditions</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
