const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { createApp } = require("../app");
const User = require("../models/User");
const Product = require("../models/Product");
const { hashPassword } = require("../utils/auth");

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/resin-store-test";

let server;
let baseUrl;
let adminToken;
let customerToken;
let createdProductId;
let createdOrderId;
let createdCustomOrderId;

async function api(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

before(async () => {
  await mongoose.connect(TEST_MONGO_URI);
  await mongoose.connection.dropDatabase();

  await User.create({
    name: "Test Admin",
    email: "admin@test.local",
    mobile: "9999999999",
    passwordHash: hashPassword("AdminTest@123"),
    role: "admin",
  });

  const app = createApp();
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("The Resin Store Backend API", () => {
  it("reports healthy status with connected MongoDB", async () => {
    const { status, data } = await api("/api/health");
    assert.equal(status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.db, "connected");
    assert.ok(data.coupons.includes("FIRST10"));
  });

  it("prevents privilege escalation on public signup", async () => {
    const { status, data } = await api("/api/auth/signup", {
      method: "POST",
      body: {
        name: "Riya",
        email: "riya@test.local",
        mobile: "9876543210",
        password: "Password123",
        role: "admin",
      },
    });
    assert.equal(status, 201);
    assert.equal(data.user.role, "customer");
    assert.equal(data.user.passwordHash, undefined);
    customerToken = data.token;
  });

  it("blocks customer from admin login and admin product routes", async () => {
    const loginRes = await api("/api/auth/admin-login", {
      method: "POST",
      body: { email: "riya@test.local", password: "Password123" },
    });
    assert.equal(loginRes.status, 401);

    const createRes = await api("/api/products", {
      method: "POST",
      token: customerToken,
      body: { name: "Hack", category: "Frames", description: "Nope", price: 1 },
    });
    assert.equal(createRes.status, 403);
  });

  it("authenticates admin and supports full product CRUD", async () => {
    const loginRes = await api("/api/auth/admin-login", {
      method: "POST",
      body: { email: "admin@test.local", password: "AdminTest@123" },
    });
    assert.equal(loginRes.status, 200);
    adminToken = loginRes.data.token;

    const created = await api("/api/products", {
      method: "POST",
      token: adminToken,
      body: {
        name: "Floral Test Keychain",
        category: "Keychains",
        description: "Handmade floral resin keychain",
        sizes: ["2 inch", "3 inch"],
        sizePricing: {
          "2 inch": { price: 150, bulkRates: { 10: 120, 50: 100, 100: 90, 200: 80 } },
          "3 inch": { price: 200, bulkRates: { 10: 160, 50: 140, 100: 120, 200: 100 } },
        },
        colors: ["Pink", "Gold"],
        stock: 20,
        bestseller: true,
        tags: ["keychain", "diwali", "bulk"],
      },
    });
    assert.equal(created.status, 201);
    createdProductId = created.data.product.id;

    const list = await api("/api/products?category=Keychains&search=Floral");
    assert.equal(list.status, 200);
    assert.equal(list.data.products.length, 1);

    const review = await api(`/api/products/${createdProductId}/reviews`, {
      method: "POST",
      token: customerToken,
      body: { rating: 4, comment: "Pretty finish!" },
    });
    assert.equal(review.status, 201);
    assert.equal(review.data.product.rating, 4);
    assert.equal(review.data.product.reviews.length, 1);
  });

  it("supports secure token-based password reset", async () => {
    const reqReset = await api("/api/auth/forgot-password", {
      method: "POST",
      body: { email: "riya@test.local" },
    });
    assert.equal(reqReset.status, 200);
    assert.ok(reqReset.data.demoResetToken);

    const badReset = await api("/api/auth/reset-password", {
      method: "POST",
      body: { email: "riya@test.local", token: "wrong-token", newPassword: "NewPassword1" },
    });
    assert.equal(badReset.status, 400);

    const okReset = await api("/api/auth/reset-password", {
      method: "POST",
      body: {
        email: "riya@test.local",
        token: reqReset.data.demoResetToken,
        newPassword: "NewPassword1",
      },
    });
    assert.equal(okReset.status, 200);

    const loginNew = await api("/api/auth/login", {
      method: "POST",
      body: { email: "riya@test.local", password: "NewPassword1" },
    });
    assert.equal(loginNew.status, 200);
  });

  it("calculates totals server-side, applies FIRST10, and deducts stock across variants", async () => {
    const orderRes = await api("/api/orders", {
      method: "POST",
      token: customerToken,
      body: {
        items: [
          { id: createdProductId, selectedSize: "2 inch", selectedColor: "Pink", quantity: 3 },
          { id: createdProductId, selectedSize: "3 inch", selectedColor: "Gold", quantity: 2 },
        ],
        customer: {
          name: "Riya",
          mobile: "9876543210",
          email: "riya@test.local",
          address: "12 Rose Lane",
          city: "Jaipur",
          state: "Rajasthan",
          pincode: "302001",
        },
        couponCode: "FIRST10",
        payment: "UPI",
      },
    });
    assert.equal(orderRes.status, 201);
    const order = orderRes.data.order;
    createdOrderId = order.orderId;

    // 3 * 150 + 2 * 200 = 850; FIRST10 = 85 off => 765; delivery = 99 => 864
    assert.equal(order.subtotal, 850);
    assert.equal(order.discount, 85);
    assert.equal(order.deliveryCharge, 99);
    assert.equal(order.total, 864);

    const updatedProduct = await Product.findOne({ id: createdProductId }).lean();
    assert.equal(updatedProduct.stock, 15);
  });

  it("rejects orders exceeding stock and restores stock when cancelled", async () => {
    const tooMany = await api("/api/orders", {
      method: "POST",
      token: customerToken,
      body: {
        items: [{ id: createdProductId, selectedSize: "2 inch", quantity: 99 }],
        customer: {
          name: "Riya",
          mobile: "9876543210",
          email: "riya@test.local",
          address: "12 Rose Lane",
          city: "Jaipur",
          state: "Rajasthan",
          pincode: "302001",
        },
        payment: "Cash on Delivery",
      },
    });
    assert.equal(tooMany.status, 400);

    const cancelRes = await api(`/api/orders/${createdOrderId}`, {
      method: "PATCH",
      token: adminToken,
      body: { status: "Cancelled" },
    });
    assert.equal(cancelRes.status, 200);

    const restored = await Product.findOne({ id: createdProductId }).lean();
    assert.equal(restored.stock, 20);
  });

  it("runs full custom order quote, payment submission, and admin verification flow", async () => {
    const created = await api("/api/custom-orders", {
      method: "POST",
      token: customerToken,
      body: {
        productType: "Photo Frame",
        themeColor: "Pink & Gold",
        nameText: "Riya & Arjun",
        mobile: "9876543210",
        instructions: "Floral pink resin frame with gold leaf border.",
      },
    });
    assert.equal(created.status, 201);
    createdCustomOrderId = created.data.customOrder.id;

    const priced = await api(`/api/custom-orders/${createdCustomOrderId}`, {
      method: "PATCH",
      token: adminToken,
      body: { price: 899, status: "Designing" },
    });
    assert.equal(priced.status, 200);
    assert.equal(priced.data.customOrder.paymentStatus, "Payment Pending");

    const submitted = await api(`/api/custom-orders/${createdCustomOrderId}/payment-submitted`, {
      method: "POST",
      token: customerToken,
    });
    assert.equal(submitted.status, 200);
    assert.equal(submitted.data.customOrder.paymentStatus, "Payment Verification Pending");

    const verified = await api(`/api/custom-orders/${createdCustomOrderId}`, {
      method: "PATCH",
      token: adminToken,
      body: { paymentStatus: "Paid", status: "In Progress" },
    });
    assert.equal(verified.status, 200);
    assert.equal(verified.data.customOrder.paymentStatus, "Paid");

    const notifs = await api("/api/notifications", { token: adminToken });
    assert.equal(notifs.status, 200);
    assert.ok(notifs.data.notifications.length >= 2);
  });

  it("serves all four AI endpoints cleanly", async () => {
    const chat = await api("/api/ai/chat", {
      method: "POST",
      body: { message: "Diwali return gift under 200 chahiye" },
    });
    assert.equal(chat.status, 200);
    assert.ok(chat.data.reply.length > 10);
    assert.ok(Array.isArray(chat.data.products));

    const gifts = await api("/api/ai/gift-finder", {
      method: "POST",
      body: { occasion: "Diwali", quantity: 10, minBudget: 100, maxBudget: 200, productType: "Any" },
    });
    assert.equal(gifts.status, 200);
    assert.ok(gifts.data.summary.length > 10);
    assert.ok(gifts.data.recommendations.length >= 1);

    const idea = await api("/api/ai/custom-idea", {
      method: "POST",
      body: { productType: "Photo Frame", occasion: "Anniversary", nameText: "Khushi & Rohan" },
    });
    assert.equal(idea.status, 200);
    assert.ok(idea.data.instructions.includes("Khushi & Rohan"));

    const desc = await api("/api/ai/generate-description", {
      method: "POST",
      token: adminToken,
      body: { name: "Rose Quartz Coaster", category: "Coasters", colors: "Pink, Gold", sizes: "4 inch" },
    });
    assert.equal(desc.status, 200);
    assert.ok(desc.data.description.includes("Rose Quartz Coaster"));
  });
});
