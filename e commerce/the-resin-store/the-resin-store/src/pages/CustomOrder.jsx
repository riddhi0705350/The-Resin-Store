import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../index.css";

function CustomOrder() {
  const navigate = useNavigate();

  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  const [formData, setFormData] = useState({
    productType: "",
    size: "",
    nameText: "",
    themeColor: "",
    mobile: currentUser?.mobile || "",
    instructions: "",
  });

  const [photoPreview, setPhotoPreview] = useState("");
  const [referencePreview, setReferencePreview] = useState("");

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setPhotoPreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleReferenceChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setReferencePreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.productType ||
      !formData.mobile ||
      !formData.instructions
    ) {
      alert(
        "Please fill Product Type, Mobile Number and Customization Instructions."
      );
      return;
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      alert("Please enter a valid 10 digit mobile number.");
      return;
    }

    const customOrder = {
      id: "CUSTOM-" + Date.now(),

      userEmail: currentUser.email,

      customerName: currentUser.name || "",

      productType: formData.productType,

      size: formData.size,

      nameText: formData.nameText,

      themeColor: formData.themeColor,

      mobile: formData.mobile,

      instructions: formData.instructions,

      photo: photoPreview,

      referenceImage: referencePreview,

      status: "New Request",

      date: new Date().toLocaleDateString("en-IN"),

      time: new Date().toLocaleTimeString("en-IN"),
    };

    const existingOrders = JSON.parse(
      localStorage.getItem("resin-custom-orders") || "[]"
    );

    const updatedOrders = [
      ...existingOrders,
      customOrder,
    ];

    localStorage.setItem(
      "resin-custom-orders",
      JSON.stringify(updatedOrders)
    );

    alert(
      "Your custom order request has been submitted successfully! ✨ We will contact you soon."
    );

    navigate("/");
  };

  return (
    <div className="custom-order-page">

      <Navbar />

      <div className="custom-order-container">

        <div className="custom-order-header">

          <p className="section-small">
            THE RESIN STORE
          </p>

          <h1>
            Create Your Custom Order ✨
          </h1>

          <p>
            Tell us how you want your product to be customized.
          </p>

        </div>


        <form
          className="custom-order-form"
          onSubmit={handleSubmit}
        >

          {/* PRODUCT TYPE */}

          <div className="custom-field">

            <label>
              What would you like to customize? *
            </label>

            <select
              name="productType"
              value={formData.productType}
              onChange={handleChange}
            >

              <option value="">
                Select Product
              </option>

              <option value="Resin Frame">
                Resin Frame
              </option>

              <option value="Photo Frame">
                Photo Frame
              </option>

              <option value="Varmala Preservation">
                Varmala Preservation
              </option>

              <option value="Resin Keychain">
                Resin Keychain
              </option>

              <option value="Resin Coaster">
                Resin Coaster
              </option>

              <option value="Pooja Thali">
                Pooja Thali
              </option>

              <option value="Resin Clock">
                Resin Clock
              </option>

              <option value="Customized Gift">
                Customized Gift
              </option>

              <option value="Other">
                Other
              </option>

            </select>

          </div>


          {/* SIZE */}

          <div className="custom-field">

            <label>
              Preferred Size
            </label>

            <input
              type="text"
              name="size"
              placeholder="Example: 8x10 inch, 12 inch, 4 inch"
              value={formData.size}
              onChange={handleChange}
            />

          </div>


          {/* PHOTO */}

          <div className="custom-upload-box">

            <h3>
              🖼️ Upload Your Photo
            </h3>

            <p>
              Upload the photo you want us to use in your customized product.
            </p>

            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
            />

            {photoPreview && (

              <div className="custom-image-preview">

                <img
                  src={photoPreview}
                  alt="Customer Upload"
                />

              </div>

            )}

          </div>


          {/* NAME */}

          <div className="custom-field">

            <label>
              Name / Text to Add
            </label>

            <input
              type="text"
              name="nameText"
              placeholder="Example: Khushi ❤️ Rohan"
              value={formData.nameText}
              onChange={handleChange}
            />

          </div>


          {/* THEME */}

          <div className="custom-field">

            <label>
              Preferred Color / Theme
            </label>

            <input
              type="text"
              name="themeColor"
              placeholder="Example: Pink & Gold, White Theme, Floral"
              value={formData.themeColor}
              onChange={handleChange}
            />

          </div>


          {/* MOBILE */}

          <div className="custom-field">

            <label>
              Mobile Number *
            </label>

            <input
              type="tel"
              name="mobile"
              maxLength="10"
              placeholder="Enter your mobile number"
              value={formData.mobile}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  mobile: e.target.value.replace(/\D/g, ""),
                })
              }
            />

          </div>


          {/* REFERENCE IMAGE */}

          <div className="custom-upload-box">

            <h3>
              🎨 Upload Reference Image
            </h3>

            <p>
              Have a design in mind? Upload a reference image here.
            </p>

            <input
              type="file"
              accept="image/*"
              onChange={handleReferenceChange}
            />

            {referencePreview && (

              <div className="custom-image-preview">

                <img
                  src={referencePreview}
                  alt="Reference Design"
                />

              </div>

            )}

          </div>


          {/* INSTRUCTIONS */}

          <div className="custom-field full">

            <label>
              How would you like it customized? *
            </label>

            <textarea
              name="instructions"
              rows="7"
              placeholder="Example: I want a pink floral theme with gold flakes. Please add the name Khushi in white lettering..."
              value={formData.instructions}
              onChange={handleChange}
            />

          </div>


          <button
            type="submit"
            className="custom-submit-btn"
          >
            Submit Custom Order Request ✨
          </button>

        </form>

      </div>

    </div>
  );
}

export default CustomOrder;