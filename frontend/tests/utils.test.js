import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getDisplayPrice,
  getBulkRate,
  getProductUnitPrice,
  normalizeVariant,
  getCartItemKey,
  computeCartTotals,
} from "../src/utils/pricing.js";

describe("Frontend pricing & cart variant helpers", () => {
  const sampleProduct = {
    id: "p1",
    price: 999,
    sizePricing: {
      "2 inch": { price: 150, bulkRates: { 10: 120, 50: 100, 100: 90, 200: 80 } },
      "3 inch": { price: 200, bulkRates: { 10: 165, 50: 145 } },
    },
  };

  it("extracts display price from first sizePricing entry", () => {
    assert.equal(getDisplayPrice(sampleProduct), 150);
    assert.equal(getDisplayPrice({ price: 450 }), 450);
  });

  it("selects highest qualifying bulk tier", () => {
    assert.equal(getBulkRate(sampleProduct.sizePricing["2 inch"].bulkRates, 5), null);
    assert.equal(getBulkRate(sampleProduct.sizePricing["2 inch"].bulkRates, 10), 120);
    assert.equal(getBulkRate(sampleProduct.sizePricing["2 inch"].bulkRates, 75), 100);
    assert.equal(getBulkRate(sampleProduct.sizePricing["2 inch"].bulkRates, 250), 80);
  });

  it("computes unit price and bulkApplied flag", () => {
    const single = getProductUnitPrice(sampleProduct, "2 inch", 2);
    assert.equal(single.unitPrice, 150);
    assert.equal(single.bulkApplied, false);

    const bulk = getProductUnitPrice(sampleProduct, "2 inch", 15);
    assert.equal(bulk.unitPrice, 120);
    assert.equal(bulk.bulkApplied, true);
  });

  it("normalizes null/undefined variants so return-gift items match cart keys", () => {
    assert.equal(normalizeVariant(null), "");
    assert.equal(normalizeVariant(undefined), "");
    assert.equal(
      getCartItemKey({ id: "p1", selectedSize: null, selectedColor: undefined }),
      getCartItemKey({ id: "p1", selectedSize: "", selectedColor: "" })
    );
  });

  it("computes coupons and free shipping accurately", () => {
    const underFree = computeCartTotals(500, "FIRST10");
    assert.equal(underFree.discount, 50);
    assert.equal(underFree.deliveryCharge, 99);
    assert.equal(underFree.total, 549);

    const resin15 = computeCartTotals(2000, "RESIN15");
    assert.equal(resin15.discount, 300);
    assert.equal(resin15.deliveryCharge, 0);
    assert.equal(resin15.total, 1700);

    const minNotMet = computeCartTotals(1000, "RESIN15");
    assert.equal(minNotMet.couponCode, "");
    assert.equal(minNotMet.discount, 0);
  });
});
