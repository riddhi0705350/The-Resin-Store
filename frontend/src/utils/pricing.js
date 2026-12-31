export function getDisplayPrice(product) {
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

export function getBulkRate(rates, quantity) {
  if (!rates || typeof rates !== "object") return null;
  let selectedRate = null;
  let selectedMinimum = 0;

  Object.entries(rates).forEach(([minimum, rate]) => {
    const minQty = Number(minimum);
    const rateValue = Number(rate);
    if (
      !Number.isNaN(minQty) &&
      !Number.isNaN(rateValue) &&
      rateValue > 0 &&
      quantity >= minQty &&
      minQty >= selectedMinimum
    ) {
      selectedMinimum = minQty;
      selectedRate = rateValue;
    }
  });

  return selectedRate;
}

export function getProductUnitPrice(product, selectedSize = "", quantity = 1) {
  const qty = Math.max(1, Number(quantity) || 1);
  const sizePricing =
    product?.sizePricing && typeof product.sizePricing === "object"
      ? product.sizePricing
      : {};

  let sizeKey = normalizeVariant(selectedSize);
  if (!sizeKey && Object.keys(sizePricing).length > 0) {
    sizeKey = Object.keys(sizePricing)[0];
  }

  const sizeData = sizeKey ? sizePricing[sizeKey] : null;
  const basePrice =
    sizeData && typeof sizeData === "object" && Number(sizeData.price) > 0
      ? Number(sizeData.price)
      : typeof sizeData === "number" && sizeData > 0
      ? Number(sizeData)
      : getDisplayPrice(product);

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

export function normalizeVariant(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

export function getCartItemKey(item) {
  return `${String(item?.id ?? "")}::${normalizeVariant(item?.selectedSize)}::${normalizeVariant(item?.selectedColor)}`;
}

export function computeCartTotals(subtotal, couponCode = "") {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const code = String(couponCode || "").trim().toUpperCase();

  let discount = 0;
  let appliedCoupon = "";

  if (code === "FIRST10") {
    appliedCoupon = "FIRST10";
    discount = Math.round(safeSubtotal * 0.1);
  } else if (code === "RESIN15" && safeSubtotal >= 1500) {
    appliedCoupon = "RESIN15";
    discount = Math.round(safeSubtotal * 0.15);
  }

  const amountAfterDiscount = Math.max(0, safeSubtotal - discount);
  const deliveryCharge =
    amountAfterDiscount === 0 ? 0 : amountAfterDiscount >= 999 ? 0 : 99;
  const total = amountAfterDiscount + deliveryCharge;

  return {
    subtotal: safeSubtotal,
    couponCode: appliedCoupon,
    discount,
    deliveryCharge,
    total,
  };
}
