const mongoose = require("mongoose");

const customOrderSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    userId: {
      type: String,
      default: "",
    },
    customerName: { type: String, default: "" },
    orderType: {
      type: String,
      enum: ["Custom Order", "Return Gift Quote"],
      default: "Custom Order",
    },
    productType: { type: String, required: true },
    occasion: { type: String, default: "" },
    quantity: { type: mongoose.Schema.Types.Mixed, default: "" },
    minBudget: { type: mongoose.Schema.Types.Mixed, default: "" },
    maxBudget: { type: mongoose.Schema.Types.Mixed, default: "" },
    size: { type: String, default: "" },
    nameText: { type: String, default: "" },
    themeColor: { type: String, default: "" },
    mobile: { type: String, required: true },
    instructions: { type: String, required: true },
    photo: { type: String, default: "" },
    referenceImage: { type: String, default: "" },
    price: { type: Number, default: 0, min: 0 },
    paymentAmount: { type: Number, default: 0, min: 0 },
    paymentStatus: {
      type: String,
      enum: [
        "Not Set",
        "Payment Pending",
        "Payment Verification Pending",
        "Paid",
        "Failed",
      ],
      default: "Not Set",
    },
    paymentMethod: { type: String, default: "" },
    paymentSubmittedDate: { type: String, default: "" },
    paymentSubmittedTime: { type: String, default: "" },
    paymentSubmittedAt: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "New Request",
        "Contacted",
        "Designing",
        "In Progress",
        "Completed",
        "Cancelled",
      ],
      default: "New Request",
    },
    date: { type: String, default: "" },
    time: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CustomOrder", customOrderSchema);
