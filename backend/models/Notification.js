const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    type: {
      type: String,
      default: "new-order",
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    orderId: { type: String, default: "" },
    customOrderId: { type: String, default: "" },
    customerName: { type: String, default: "" },
    total: { type: Number, default: 0 },
    read: { type: Boolean, default: false },
    date: { type: String, default: "" },
    time: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
