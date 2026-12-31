import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/hooks";
import { apiRequest, fetchProductsCached } from "../utils/api";
import { getDisplayPrice, getProductUnitPrice } from "../utils/pricing";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";
import "../index.css";

function ReturnGiftBuilder() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [occasion, setOccasion] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [customQuantity, setCustomQuantity] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [productType, setProductType] = useState("Any");
  const [searched, setSearched] = useState(false);

  const [aiInsight, setAiInsight] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchProductsCached().then((list) => {
      if (!cancelled) setProducts(Array.isArray(list) ? list : []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const actualQuantity = useMemo(() => {
    if (quantity === "custom") {
      const value = Number(customQuantity);
      return value > 0 ? Math.floor(value) : 0;
    }
    return Number(quantity);
  }, [quantity, customQuantity]);

  const matchedProducts = useMemo(() => {
    if (!searched || !actualQuantity || !minBudget || !maxBudget) return [];
    const minimumBudget = Number(minBudget);
    const maximumBudget = Number(maxBudget);
    if (minimumBudget <= 0 || maximumBudget <= 0 || minimumBudget > maximumBudget) {
      return [];
    }

    const purpose = String(occasion || "").toLowerCase();
    const purposeWords = purpose.split(/\s+/).filter((w) => w.length > 2);

    return products
      .map((product) => {
        const { basePrice, unitPrice } = getProductUnitPrice(
          product,
          "",
          actualQuantity
        );
        const totalPrice = unitPrice * actualQuantity;
        const savings =
          basePrice > unitPrice ? (basePrice - unitPrice) * actualQuantity : 0;

        let matchScore = product?.bestseller ? 1 : 0;
        const name = String(product?.name || "").toLowerCase();
        const category = String(product?.category || "").toLowerCase();
        const tags = Array.isArray(product?.tags)
          ? product.tags.join(" ").toLowerCase()
          : "";

        purposeWords.forEach((word) => {
          if (name.includes(word)) matchScore += 5;
          if (category.includes(word)) matchScore += 3;
          if (tags.includes(word)) matchScore += 3;
        });

        return {
          ...product,
          builderUnitPrice: unitPrice,
          builderBasePrice: basePrice,
          builderTotalPrice: totalPrice,
          builderSavings: savings,
          matchScore,
        };
      })
      .filter((product) => {
        const name = String(product?.name || "").toLowerCase();
        const category = String(product?.category || "").toLowerCase();
        const stockAvailable =
          product?.stock === undefined ||
          product?.stock === null ||
          Number(product.stock) >= actualQuantity;
        const typeMatches =
          productType === "Any" ||
          category.includes(productType.toLowerCase()) ||
          name.includes(productType.toLowerCase());
        const budgetMatches =
          product.builderUnitPrice >= minimumBudget &&
          product.builderUnitPrice <= maximumBudget;
        return stockAvailable && typeMatches && budgetMatches;
      })
      .sort((a, b) =>
        b.matchScore !== a.matchScore
          ? b.matchScore - a.matchScore
          : a.builderUnitPrice - b.builderUnitPrice
      );
  }, [searched, actualQuantity, minBudget, maxBudget, productType, occasion, products]);

  const handleFindGifts = async () => {
    if (!occasion.trim()) {
      alert("Please enter the purpose of your return gifts.");
      return;
    }
    if (!actualQuantity || actualQuantity < 1) {
      alert("Please enter a valid quantity.");
      return;
    }
    if (
      !minBudget ||
      Number(minBudget) <= 0 ||
      !maxBudget ||
      Number(maxBudget) <= 0
    ) {
      alert("Please enter your minimum and maximum budget.");
      return;
    }
    if (Number(minBudget) > Number(maxBudget)) {
      alert("Minimum budget cannot be greater than maximum budget.");
      return;
    }

    setSearched(true);
    setAiLoading(true);
    setAiInsight("");

    setTimeout(() => {
      document
        .getElementById("rgb-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    try {
      const data = await apiRequest("/api/ai/gift-finder", {
        method: "POST",
        auth: false,
        body: {
          occasion,
          quantity: actualQuantity,
          minBudget: Number(minBudget),
          maxBudget: Number(maxBudget),
          productType,
        },
      });
      setAiInsight(String(data.summary || "").replace(/\*\*/g, ""));
    } catch {
      setAiInsight("");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    const selectedSize =
      product?.sizePricing && Object.keys(product.sizePricing).length > 0
        ? Object.keys(product.sizePricing)[0]
        : product?.sizes?.[0] || "";

    const ok = addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      image: product.image,
      price: product.builderUnitPrice,
      originalPrice: product.builderBasePrice,
      bulkApplied: product.builderSavings > 0,
      quantity: actualQuantity,
      selectedSize,
      selectedColor: product?.colors?.[0] || "",
      returnGiftBuilder: true,
      returnGiftOccasion: occasion,
    });

    if (ok) {
      alert(`${actualQuantity} gifts of ${product.name} added to cart! 🎁`);
    }
  };

  const handleReset = () => {
    setOccasion("");
    setQuantity("10");
    setCustomQuantity("");
    setMinBudget("");
    setMaxBudget("");
    setProductType("Any");
    setSearched(false);
    setAiInsight("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <Navbar />

      <main className="rgb-page">
        <section className="rgb-hero">
          <div className="rgb-hero-content">
            <span className="rgb-eyebrow">
              AI-POWERED RETURN GIFT SHOPPING
            </span>
            <h1>
              Build Your Perfect
              <br />
              Return Gift 🎁
            </h1>
            <p>
              Tell us your occasion, quantity and budget. We'll match handmade
              resin gifts with automatic bulk discounts and AI recommendations.
            </p>
          </div>
        </section>

        <section className="rgb-builder">
          <div className="rgb-step">
            <span className="rgb-step-number">1</span>
            <div>
              <h3>What is the purpose of your return gifts?</h3>
              <input
                type="text"
                className="rgb-input"
                placeholder="Example: Diwali, Wedding, Baby Shower, Office Event..."
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
              />
              <small>
                Tell us the occasion or purpose for which you need the gifts.
              </small>
            </div>
          </div>

          <div className="rgb-step">
            <span className="rgb-step-number">2</span>
            <div>
              <h3>How many gifts do you need?</h3>
              <div className="rgb-options">
                {["10", "50", "100", "200"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={
                      quantity === item ? "rgb-option active" : "rgb-option"
                    }
                    onClick={() => setQuantity(item)}
                  >
                    {item} pcs
                  </button>
                ))}
                <button
                  type="button"
                  className={
                    quantity === "custom" ? "rgb-option active" : "rgb-option"
                  }
                  onClick={() => setQuantity("custom")}
                >
                  Custom
                </button>
              </div>
              {quantity === "custom" && (
                <input
                  className="rgb-input rgb-custom-input"
                  type="number"
                  min="1"
                  placeholder="Enter quantity"
                  value={customQuantity}
                  onChange={(e) => setCustomQuantity(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="rgb-step">
            <span className="rgb-step-number">3</span>
            <div>
              <h3>What's your budget per gift?</h3>
              <div className="rgb-budget-range">
                <div className="rgb-budget-field">
                  <label>Minimum</label>
                  <div className="rgb-budget-wrap">
                    <span>₹</span>
                    <input
                      className="rgb-input"
                      type="number"
                      min="1"
                      placeholder="100"
                      value={minBudget}
                      onChange={(e) => setMinBudget(e.target.value)}
                    />
                  </div>
                </div>
                <div className="rgb-budget-field">
                  <label>Maximum</label>
                  <div className="rgb-budget-wrap">
                    <span>₹</span>
                    <input
                      className="rgb-input"
                      type="number"
                      min="1"
                      placeholder="200"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <small>
                Example: Enter ₹100 to ₹200 to see bulk-discounted gifts inside
                your budget.
              </small>
            </div>
          </div>

          <div className="rgb-step">
            <span className="rgb-step-number">4</span>
            <div>
              <h3>What type of gift are you looking for?</h3>
              <select
                className="rgb-select"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
              >
                <option value="Any">Any type</option>
                <option value="Pooja">Pooja</option>
                <option value="Keychain">Keychain</option>
                <option value="Coaster">Coasters</option>
                <option value="Frame">Frame</option>
                <option value="Shubh Labh">Shubh Labh</option>
                <option value="Tealight">Tealight</option>
              </select>
            </div>
          </div>

          <div className="rgb-actions">
            <button
              type="button"
              className="rgb-find-btn"
              onClick={handleFindGifts}
            >
              ✨ Find Gifts with AI →
            </button>
            <button
              type="button"
              className="rgb-reset-btn"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </section>

        {searched && (
          <section className="rgb-results" id="rgb-results">
            <div className="rgb-results-header">
              <h2>
                Matching Gifts for{" "}
                <span>{occasion || "Your Event"}</span>
              </h2>
              <p>
                Showing <strong>{matchedProducts.length}</strong> in-stock
                option(s) for <strong>{actualQuantity} pcs</strong> between ₹
                {minBudget}–₹{maxBudget}/pc
              </p>
            </div>

            {(aiLoading || aiInsight) && (
              <div className="ai-insight-banner">
                <span className="ai-insight-badge">✨ Resin AI Suggestion</span>
                <p>
                  {aiLoading
                    ? "Analyzing bulk rates & occasion fit…"
                    : aiInsight}
                </p>
              </div>
            )}

            {matchedProducts.length === 0 ? (
              <div className="rgb-empty">
                <h3>No Exact In-Stock Matches</h3>
                <p>
                  Try adjusting your budget range or request a custom bulk quote
                  and we'll design something within your budget.
                </p>
                <Link
                  to="/custom-order?type=return-gift"
                  className="rgb-quote-btn"
                >
                  Request Return Gift Quote →
                </Link>
              </div>
            ) : (
              <div className="rgb-results-grid">
                {matchedProducts.map((product) => (
                  <article className="rgb-result-card" key={product.id}>
                    <Link
                      to={`/product/${product.id}`}
                      className="rgb-result-image"
                    >
                      <img
                        src={product.image || PRODUCT_PLACEHOLDER}
                        alt={product.name}
                      />
                    </Link>

                    <div className="rgb-result-info">
                      <span className="rgb-result-category">
                        {product.category}
                      </span>
                      <h3>{product.name}</h3>
                      <p className="rgb-unit-price">
                        <strong>
                          ₹{product.builderUnitPrice.toLocaleString("en-IN")}
                        </strong>{" "}
                        / pc{" "}
                        {product.builderSavings > 0 && (
                          <span style={{ textDecoration: "line-through", opacity: 0.6 }}>
                            ₹{getDisplayPrice(product)}
                          </span>
                        )}
                      </p>
                      <p className="rgb-total-price">
                        Total ({actualQuantity} pcs):{" "}
                        <strong>
                          ₹{product.builderTotalPrice.toLocaleString("en-IN")}
                        </strong>
                      </p>
                      {product.builderSavings > 0 && (
                        <p className="rgb-savings">
                          🎉 You save ₹
                          {product.builderSavings.toLocaleString("en-IN")}!
                        </p>
                      )}
                      <button
                        type="button"
                        className="rgb-add-btn"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add {actualQuantity} pcs to Cart
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}

export default ReturnGiftBuilder;
