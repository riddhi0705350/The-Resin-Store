import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { buildWhatsAppUrl } from "../utils/whatsapp";
import { useAuth } from "../context/hooks";
import { apiRequest } from "../utils/api";
import "../index.css";

const MAX_IMAGE_MB = 3;

function CustomOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, isAuthenticated } = useAuth();

  const isReturnGiftQuote =
    new URLSearchParams(location.search).get("type") === "return-gift";

  const [formData, setFormData] = useState({
    productType: isReturnGiftQuote ? "Return Gift" : "",
    occasion: "",
    quantity: "",
    minBudget: "",
    maxBudget: "",
    size: "",
    nameText: "",
    themeColor: "",
    mobile: currentUser?.mobile || "",
    instructions: "",
  });

  const [photoPreview, setPhotoPreview] = useState("");
  const [referencePreview, setReferencePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiEstimate, setAiEstimate] = useState("");

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const readImageFile = (file, setter) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      alert(`Image must be smaller than ${MAX_IMAGE_MB}MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setter(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleAiIdea = async () => {
    if (!formData.productType) {
      alert("Please select a product type first so AI can tailor ideas.");
      return;
    }
    setAiLoading(true);
    try {
      const data = await apiRequest("/api/ai/custom-idea", {
        method: "POST",
        auth: false,
        body: {
          productType: formData.productType,
          occasion: formData.occasion,
          themeColor: formData.themeColor,
          nameText: formData.nameText,
        },
      });
      setFormData((prev) => ({
        ...prev,
        themeColor: prev.themeColor || data.suggestedTheme || "",
        size: prev.size || data.suggestedSize || "",
        instructions: data.instructions || prev.instructions,
      }));
      if (data.estimatedRange) {
        setAiEstimate(data.estimatedRange);
      }
      alert("AI drafted your custom order idea! Feel free to tweak it. ✨");
    } catch {
      alert("Could not generate AI idea right now.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.productType) {
      alert("Please select what you would like to customize.");
      return;
    }
    if (!/^\d{10}$/.test(formData.mobile)) {
      alert("Please enter a valid 10 digit mobile number.");
      return;
    }

    if (isReturnGiftQuote || formData.productType === "Return Gift") {
      if (!formData.occasion.trim()) {
        alert("Please enter the occasion.");
        return;
      }
      if (!formData.quantity || Number(formData.quantity) <= 0) {
        alert("Please enter a valid quantity.");
        return;
      }
      if (
        !formData.minBudget ||
        Number(formData.minBudget) <= 0 ||
        !formData.maxBudget ||
        Number(formData.maxBudget) <= 0
      ) {
        alert("Please enter your minimum and maximum budget.");
        return;
      }
      if (Number(formData.minBudget) > Number(formData.maxBudget)) {
        alert("Minimum budget cannot be greater than maximum budget.");
        return;
      }
    }

    if (!formData.instructions.trim()) {
      alert("Please enter your customization or requirements.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/custom-orders", {
        method: "POST",
        body: {
          orderType: isReturnGiftQuote ? "Return Gift Quote" : "Custom Order",
          productType: formData.productType,
          occasion: formData.occasion,
          quantity: formData.quantity ? Number(formData.quantity) : "",
          minBudget: formData.minBudget ? Number(formData.minBudget) : "",
          maxBudget: formData.maxBudget ? Number(formData.maxBudget) : "",
          size: formData.size,
          nameText: formData.nameText,
          themeColor: formData.themeColor,
          mobile: formData.mobile,
          instructions: formData.instructions,
          photo: photoPreview,
          referenceImage: referencePreview,
        },
      });

      alert(
        isReturnGiftQuote
          ? "Your return gift quote request has been submitted! 🎁"
          : "Your custom order request has been submitted! ✨"
      );
      navigate("/orders");
    } catch (err) {
      alert(err.message || "Could not submit your custom order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="custom-order-page">
      <Navbar />

      <div className="custom-order-container">
        <div className="custom-order-header">
          <p className="section-small">RESINERA</p>
          <h1>
            {isReturnGiftQuote
              ? "Request Your Return Gift Quote 🎁"
              : "Create Your Custom Order ✨"}
          </h1>
          <p>
            {isReturnGiftQuote
              ? "Tell us about your return gift requirement and we'll craft the perfect option."
              : "Tell us how you want your product customized — or let AI draft your idea!"}
          </p>
        </div>

        <form className="custom-order-form" onSubmit={handleSubmit}>
          <div className="custom-field">
            <label>What would you like to customize? *</label>
            <select
              name="productType"
              value={formData.productType}
              onChange={handleChange}
            >
              <option value="">Select Product</option>
              <option value="Return Gift">Return Gift</option>
              <option value="Resin Frame">Resin Frame</option>
              <option value="Photo Frame">Photo Frame</option>
              <option value="Varmala Preservation">Varmala Preservation</option>
              <option value="Resin Keychain">Resin Keychain</option>
              <option value="Resin Coaster">Resin Coaster</option>
              <option value="Pooja Thali">Pooja Thali</option>
              <option value="Resin Clock">Resin Clock</option>
              <option value="Customized Gift">Customized Gift</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {(isReturnGiftQuote || formData.productType === "Return Gift") && (
            <>
              <div className="custom-field">
                <label>🎉 Occasion *</label>
                <input
                  type="text"
                  name="occasion"
                  placeholder="Example: Diwali, Wedding, Baby Shower"
                  value={formData.occasion}
                  onChange={handleChange}
                />
              </div>
              <div className="custom-field">
                <label>📦 Required Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  placeholder="Example: 50"
                  value={formData.quantity}
                  onChange={handleChange}
                />
              </div>
              <div className="custom-field">
                <label>💰 Minimum Budget Per Gift *</label>
                <input
                  type="number"
                  name="minBudget"
                  min="1"
                  placeholder="Example: 100"
                  value={formData.minBudget}
                  onChange={handleChange}
                />
              </div>
              <div className="custom-field">
                <label>💰 Maximum Budget Per Gift *</label>
                <input
                  type="number"
                  name="maxBudget"
                  min="1"
                  placeholder="Example: 200"
                  value={formData.maxBudget}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <div className="custom-field">
            <label>Preferred Size</label>
            <input
              type="text"
              name="size"
              placeholder="Example: 8x10 inch, 12 inch"
              value={formData.size}
              onChange={handleChange}
            />
          </div>

          <div className="custom-upload-box">
            <h3>🖼️ Upload Your Photo (max {MAX_IMAGE_MB}MB)</h3>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => readImageFile(e.target.files?.[0], setPhotoPreview)}
            />
            {photoPreview && (
              <div className="custom-image-preview">
                <img src={photoPreview} alt="Customer Upload" />
              </div>
            )}
          </div>

          <div className="custom-field">
            <label>Name / Text to Add</label>
            <input
              type="text"
              name="nameText"
              placeholder="Example: Khushi ❤️ Rohan"
              value={formData.nameText}
              onChange={handleChange}
            />
          </div>

          <div className="custom-field">
            <label>Preferred Color / Theme</label>
            <input
              type="text"
              name="themeColor"
              placeholder="Example: Pink & Gold, Pearl White, Floral"
              value={formData.themeColor}
              onChange={handleChange}
            />
          </div>

          <div className="custom-field">
            <label>Mobile Number *</label>
            <input
              type="tel"
              name="mobile"
              maxLength="10"
              placeholder="10-digit mobile number"
              value={formData.mobile}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mobile: e.target.value.replace(/\D/g, ""),
                }))
              }
            />
          </div>

          <div className="custom-upload-box">
            <h3>🎨 Upload Reference Image (max {MAX_IMAGE_MB}MB)</h3>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                readImageFile(e.target.files?.[0], setReferencePreview)
              }
            />
            {referencePreview && (
              <div className="custom-image-preview">
                <img src={referencePreview} alt="Reference Design" />
              </div>
            )}
          </div>

          <div className="custom-field full">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <label style={{ margin: 0 }}>
                {isReturnGiftQuote
                  ? "Tell us about your return gift requirements *"
                  : "How would you like it customized? *"}
              </label>
              <button
                type="button"
                className="ai-inline-btn"
                disabled={aiLoading}
                onClick={handleAiIdea}
              >
                {aiLoading ? "Drafting…" : "✨ AI Help Write Idea"}
              </button>
            </div>
            {aiEstimate && (
              <p style={{ fontSize: "13px", color: "#70434d", marginTop: "6px" }}>
                💡 Estimated custom price range: <strong>{aiEstimate}</strong>
              </p>
            )}
            <textarea
              name="instructions"
              rows="6"
              placeholder="Describe colors, flowers, names, foil accents, or click 'AI Help Write Idea' above!"
              value={formData.instructions}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="custom-submit-btn"
            disabled={submitting}
          >
            {submitting
              ? "Submitting…"
              : isReturnGiftQuote
              ? "Submit Return Gift Quote Request 🎁"
              : "Submit Custom Order Request ✨"}
          </button>

          <a
            href={buildWhatsAppUrl(
              `Hi Resinera! ✨ I want to discuss a custom order:` +
                `${formData.productType ? `\n• Product: ${formData.productType}` : ""}` +
                `${formData.themeColor ? `\n• Color/Theme: ${formData.themeColor}` : ""}` +
                `${formData.size ? `\n• Size: ${formData.size}` : ""}` +
                `${formData.nameText ? `\n• Name/Text: ${formData.nameText}` : ""}`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-inline-btn"
          >
            💬 Discuss Custom Order Directly on WhatsApp
          </a>
        </form>
      </div>
    </div>
  );
}

export default CustomOrder;
