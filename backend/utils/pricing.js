const COUPONS = {
  FIRST10: {
    code: "FIRST10",
    type: "percent",
    value: 10,
    minSubtotal: 0,
    label: "10% OFF on your order",
  },
  RESIN15: {
    code: "RESIN15",
    type: "percent",
    value: 15,
    minSubtotal: 1500,
    label: "15% OFF on orders above ₹1,500",
  },
};

function getDisplayPrice(product) {
  if (product?.sizePricing && typeof product.sizePricing === "object") {
    const entries = Object.values(product.sizePricing);
    if (entries.length > 0) {
      const first = entries[0];
      if (first && typeof first === "object" && Number(first.price) > 0) {
        return Number(first.price);
      }
      if (typeof first === "number" && first > 0) {
        return Number(first);
      }
    }
  }
  return Number(product?.price || 0);
}

function getBulkRate(rates, quantity) {
  if (!rates || typeof rates !== "object") return null;
  let bestRate = null;
  let bestMin = 0;

  for (const [minKey, rateVal] of Object.entries(rates)) {
    const minQty = Number(minKey);
    const rate = Number(rateVal);
    if (!Number.isNaN(minQty) && !Number.isNaN(rate) && rate > 0 && quantity >= minQty && minQty >= bestMin) {
      bestMin = minQty;
      bestRate = rate;
    }
  }
  return bestRate;
}

function getUnitPrice(product, selectedSize = "", quantity = 1) {
  const qty = Math.max(1, Number(quantity) || 1);
  const sizePricing = product?.sizePricing && typeof product.sizePricing === "object"
    ? product.sizePricing
    : {};

  let sizeKey = selectedSize;
  if (!sizeKey && Object.keys(sizePricing).length > 0) {
    sizeKey = Object.keys(sizePricing)[0];
  }

  const sizeData = sizeKey ? sizePricing[sizeKey] : null;
  const basePrice =
    (sizeData && typeof sizeData === "object" && Number(sizeData.price) > 0
      ? Number(sizeData.price)
      : typeof sizeData === "number" && sizeData > 0
      ? Number(sizeData)
      : getDisplayPrice(product)) || 0;

  const bulkSource =
    (sizeData && typeof sizeData === "object" && sizeData.bulkRates) ||
    product?.bulkRates ||
    null;

  const bulkRate = getBulkRate(bulkSource, qty);
  const unitPrice = bulkRate !== null && bulkRate > 0 ? bulkRate : basePrice;

  return {
    basePrice,
    unitPrice,
    bulkApplied: bulkRate !== null && bulkRate > 0 && bulkRate !== basePrice,
  };
}

function computeOrderTotals(subtotal, couponCode = "") {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const normalizedCode = String(couponCode || "").trim().toUpperCase();
  const coupon = COUPONS[normalizedCode] || null;

  let appliedCoupon = "";
  let discount = 0;

  if (coupon && safeSubtotal >= coupon.minSubtotal) {
    appliedCoupon = coupon.code;
    discount = Math.round((safeSubtotal * coupon.value) / 100);
  }

  const amountAfterDiscount = Math.max(0, safeSubtotal - discount);
  const deliveryCharge = amountAfterDiscount === 0 ? 0 : amountAfterDiscount >= 999 ? 0 : 99;
  const total = amountAfterDiscount + deliveryCharge;

  return {
    subtotal: safeSubtotal,
    couponCode: appliedCoupon,
    discount,
    deliveryCharge,
    total,
  };
}

module.exports = {
  COUPONS,
  getDisplayPrice,
  getBulkRate,
  getUnitPrice,
  computeOrderTotals,
};
