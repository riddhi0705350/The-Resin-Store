const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");
const CustomOrder = require("./models/CustomOrder");
const Notification = require("./models/Notification");

const {
  hashPassword,
  verifyPassword,
  signToken,
  generateResetToken,
} = require("./utils/auth");
const {
  COUPONS,
  getDisplayPrice,
  getUnitPrice,
  computeOrderTotals,
} = require("./utils/pricing");
const {
  getAiMode,
  chatAssistant,
  recommendReturnGifts,
  generateProductDescription,
  generateCustomIdea,
} = require("./utils/ai");
const {
  requireAuth,
  requireAdmin,
} = require("./middleware/auth");

function nowStamp() {
  const now = new Date();
  return {
    date: now.toLocaleDateString("en-IN"),
    time: now.toLocaleTimeString("en-IN"),
    full: now.toLocaleString("en-IN"),
  };
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "15mb" }));

  // ==================== ROOT & HEALTH ====================

  app.get("/", (req, res) => {
    res.json({
      name: "Resinera API",
      status: "running",
      aiMode: getAiMode(),
      dbConnected: mongoose.connection.readyState === 1,
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({
      ok: true,
      db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      aiMode: getAiMode(),
      coupons: Object.keys(COUPONS),
      timestamp: new Date().toISOString(),
    });
  });

  // ==================== AUTH ROUTES ====================

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const name = String(req.body?.name || "").trim();
      const email = String(req.body?.email || "").trim().toLowerCase();
      const mobile = String(req.body?.mobile || "").trim();
      const password = String(req.body?.password || "");

      if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email and password are required." });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
      }
      if (mobile && !/^\d{10}$/.test(mobile)) {
        return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters." });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: "An account with this email already exists." });
      }

      // Security: Never allow self-assigning admin role via public signup.
      const user = await User.create({
        name,
        email,
        mobile,
        passwordHash: hashPassword(password),
        role: "customer",
      });

      const safeUser = user.toSafeObject();
      const token = signToken({
        sub: safeUser.id,
        email: safeUser.email,
        role: safeUser.role,
        name: safeUser.name,
      });

      return res.status(201).json({
        user: safeUser,
        token,
      });
    } catch (err) {
      return res.status(500).json({ error: "Could not create account." });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = await User.findOne({ email });
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const safeUser = user.toSafeObject();
      const token = signToken({
        sub: safeUser.id,
        email: safeUser.email,
        role: safeUser.role,
        name: safeUser.name,
      });

      return res.json({
        user: safeUser,
        token,
      });
    } catch {
      return res.status(500).json({ error: "Could not login right now." });
    }
  });

  app.post("/api/auth/admin-login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");

      if (!email || !password) {
        return res.status(400).json({ error: "Admin email and password are required." });
      }

      const user = await User.findOne({ email, role: "admin" });
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: "Invalid admin email or password." });
      }

      const safeUser = user.toSafeObject();
      const token = signToken({
        sub: safeUser.id,
        email: safeUser.email,
        role: safeUser.role,
        name: safeUser.name,
      });

      return res.json({
        user: safeUser,
        token,
      });
    } catch {
      return res.status(500).json({ error: "Admin login failed." });
    }
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await User.findById(req.user.sub);
      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }
      return res.json({ user: user.toSafeObject() });
    } catch {
      return res.status(500).json({ error: "Could not fetch profile." });
    }
  });

  app.put("/api/auth/profile", requireAuth, async (req, res) => {
    try {
      const name = String(req.body?.name || "").trim();
      const mobile = String(req.body?.mobile || "").trim();

      if (!name) {
        return res.status(400).json({ error: "Name is required." });
      }
      if (mobile && !/^\d{10}$/.test(mobile)) {
        return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
      }

      const user = await User.findByIdAndUpdate(
        req.user.sub,
        { name, mobile },
        { new: true }
      );

      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }

      const safeUser = user.toSafeObject();
      const token = signToken({
        sub: safeUser.id,
        email: safeUser.email,
        role: safeUser.role,
        name: safeUser.name,
      });

      return res.json({ user: safeUser, token });
    } catch {
      return res.status(500).json({ error: "Could not update profile." });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      if (!email) {
        return res.status(400).json({ error: "Email address is required." });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ error: "No account found with this email." });
      }

      const resetToken = generateResetToken();
      user.resetToken = resetToken;
      user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      const payload = {
        message: "Password reset token generated (valid for 15 minutes).",
      };
      if (process.env.NODE_ENV !== "production") {
        payload.demoResetToken = resetToken;
      }

      return res.json(payload);
    } catch {
      return res.status(500).json({ error: "Could not generate reset token." });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const token = String(req.body?.token || "").trim();
      const newPassword = String(req.body?.newPassword || "");

      if (!email || !token || !newPassword) {
        return res.status(400).json({ error: "Email, reset token, and new password are required." });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters." });
      }

      const user = await User.findOne({
        email,
        resetToken: token,
        resetTokenExpires: { $gt: new Date() },
      });

      if (!user) {
        return res.status(400).json({ error: "Invalid or expired reset token." });
      }

      user.passwordHash = hashPassword(newPassword);
      user.resetToken = null;
      user.resetTokenExpires = null;
      await user.save();

      return res.json({ message: "Password reset successfully! Please login." });
    } catch {
      return res.status(500).json({ error: "Could not reset password." });
    }
  });

  // ==================== COUPON VALIDATION ====================

  app.post("/api/coupons/validate", (req, res) => {
    const code = String(req.body?.code || "").trim().toUpperCase();
    const subtotal = Math.max(0, Number(req.body?.subtotal) || 0);
    const coupon = COUPONS[code];

    if (!coupon) {
      return res.status(404).json({ valid: false, error: "Invalid coupon code." });
    }
    if (subtotal < coupon.minSubtotal) {
      return res.status(400).json({
        valid: false,
        error: `${coupon.code} requires a minimum order of ₹${coupon.minSubtotal.toLocaleString("en-IN")}.`,
      });
    }

    const totals = computeOrderTotals(subtotal, coupon.code);
    return res.json({
      valid: true,
      coupon,
      ...totals,
    });
  });

  // ==================== PRODUCT ROUTES ====================

  app.get("/api/products", async (req, res) => {
    try {
      const { category, search, bestseller, minPrice, maxPrice, sort } = req.query;
      const filter = {};

      if (category && category !== "All") {
        filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, "i");
      }
      if (bestseller === "true") {
        filter.bestseller = true;
      }
      if (search && String(search).trim()) {
        const rx = new RegExp(escapeRegex(String(search).trim()), "i");
        filter.$or = [{ name: rx }, { category: rx }, { description: rx }, { tags: rx }];
      }

      let products = await Product.find(filter).sort({ createdAt: -1 }).lean();

      if (minPrice !== undefined && minPrice !== "") {
        const min = Number(minPrice) || 0;
        products = products.filter((p) => getDisplayPrice(p) >= min);
      }
      if (maxPrice !== undefined && maxPrice !== "") {
        const max = Number(maxPrice);
        if (!Number.isNaN(max)) {
          products = products.filter((p) => getDisplayPrice(p) <= max);
        }
      }

      if (sort === "price-asc" || sort === "Price: Low to High") {
        products.sort((a, b) => getDisplayPrice(a) - getDisplayPrice(b));
      } else if (sort === "price-desc" || sort === "Price: High to Low") {
        products.sort((a, b) => getDisplayPrice(b) - getDisplayPrice(a));
      } else if (sort === "newest" || sort === "Newest") {
        products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else {
        products.sort((a, b) => {
          const bestDiff = Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller));
          return bestDiff !== 0 ? bestDiff : getDisplayPrice(a) - getDisplayPrice(b);
        });
      }

      return res.json({ products });
    } catch {
      return res.status(500).json({ error: "Could not load products." });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await Product.findOne({ id: String(req.params.id) }).lean();
      if (!product) {
        return res.status(404).json({ error: "Product not found." });
      }
      return res.json({ product });
    } catch {
      return res.status(500).json({ error: "Could not load product." });
    }
  });

  app.post("/api/products", requireAdmin, async (req, res) => {
    try {
      const body = req.body || {};
      const name = String(body.name || "").trim();
      const category = String(body.category || "").trim();
      const description = String(body.description || "").trim();

      if (!name || !category || !description) {
        return res.status(400).json({ error: "Name, category and description are required." });
      }

      const sizes = Array.isArray(body.sizes)
        ? body.sizes.map((s) => String(s).trim()).filter(Boolean)
        : String(body.sizes || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

      const colors = Array.isArray(body.colors)
        ? body.colors.map((c) => String(c).trim()).filter(Boolean)
        : String(body.colors || "")
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean);

      const tags = Array.isArray(body.tags)
        ? body.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(body.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

      const sizePricing = body.sizePricing && typeof body.sizePricing === "object" ? body.sizePricing : {};
      let price = Number(body.price) || 0;
      if (sizes.length > 0 && sizePricing[sizes[0]]?.price) {
        price = Number(sizePricing[sizes[0]].price) || price;
      }

      const product = await Product.create({
        id: String(body.id || `prod-${Date.now()}`),
        name,
        category,
        price,
        sizes,
        sizePricing,
        bulkRates: body.bulkRates && typeof body.bulkRates === "object" ? body.bulkRates : {},
        colors,
        description,
        stock: Math.max(0, Number(body.stock || 0)),
        bestseller: Boolean(body.bestseller),
        image: String(body.image || ""),
        tags,
        rating: 5,
        reviews: [],
      });

      return res.status(201).json({ product });
    } catch {
      return res.status(500).json({ error: "Could not create product." });
    }
  });

  app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const body = req.body || {};
      const existing = await Product.findOne({ id: String(req.params.id) });
      if (!existing) {
        return res.status(404).json({ error: "Product not found." });
      }

      if (body.name !== undefined) existing.name = String(body.name).trim();
      if (body.category !== undefined) existing.category = String(body.category).trim();
      if (body.description !== undefined) existing.description = String(body.description).trim();
      if (body.price !== undefined) existing.price = Math.max(0, Number(body.price) || 0);
      if (body.stock !== undefined) existing.stock = Math.max(0, Number(body.stock) || 0);
      if (body.bestseller !== undefined) existing.bestseller = Boolean(body.bestseller);
      if (body.image !== undefined) existing.image = String(body.image);
      if (body.sizes !== undefined) {
        existing.sizes = Array.isArray(body.sizes)
          ? body.sizes.map((s) => String(s).trim()).filter(Boolean)
          : String(body.sizes)
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
      }
      if (body.colors !== undefined) {
        existing.colors = Array.isArray(body.colors)
          ? body.colors.map((c) => String(c).trim()).filter(Boolean)
          : String(body.colors)
              .split(",")
              .map((c) => c.trim())
              .filter(Boolean);
      }
      if (body.tags !== undefined) {
        existing.tags = Array.isArray(body.tags)
          ? body.tags.map((t) => String(t).trim()).filter(Boolean)
          : String(body.tags)
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);
      }
      if (body.sizePricing !== undefined && typeof body.sizePricing === "object") {
        existing.sizePricing = body.sizePricing;
        existing.markModified("sizePricing");
      }
      if (body.bulkRates !== undefined && typeof body.bulkRates === "object") {
        existing.bulkRates = body.bulkRates;
        existing.markModified("bulkRates");
      }

      await existing.save();
      return res.json({ product: existing });
    } catch {
      return res.status(500).json({ error: "Could not update product." });
    }
  });

  app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const deleted = await Product.findOneAndDelete({ id: String(req.params.id) });
      if (!deleted) {
        return res.status(404).json({ error: "Product not found." });
      }
      return res.json({ deleted: true, id: deleted.id });
    } catch {
      return res.status(500).json({ error: "Could not delete product." });
    }
  });

  app.post("/api/products/:id/reviews", requireAuth, async (req, res) => {
    try {
      const rating = Number(req.body?.rating);
      const comment = String(req.body?.comment || "").trim();

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Please select a rating between 1 and 5 stars." });
      }

      const product = await Product.findOne({ id: String(req.params.id) });
      if (!product) {
        return res.status(404).json({ error: "Product not found." });
      }

      product.reviews.unshift({
        userName: req.user.name || "Customer",
        userEmail: req.user.email,
        rating,
        comment,
      });

      const avg =
        product.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
        product.reviews.length;
      product.rating = Number(avg.toFixed(1));
      await product.save();

      return res.status(201).json({ product });
    } catch {
      return res.status(500).json({ error: "Could not submit review." });
    }
  });

  // ==================== ORDERS ROUTES ====================

  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const body = req.body || {};
      const items = Array.isArray(body.items) ? body.items : [];
      const customer = body.customer || {};
      const payment = String(body.payment || "UPI");

      if (items.length === 0) {
        return res.status(400).json({ error: "Order must contain at least one item." });
      }

      const requiredFields = ["name", "mobile", "email", "address", "city", "state", "pincode"];
      for (const field of requiredFields) {
        if (!String(customer[field] || "").trim()) {
          return res.status(400).json({ error: `Missing delivery field: ${field}` });
        }
      }
      if (!/^\d{10}$/.test(String(customer.mobile))) {
        return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
      }
      if (!/^\d{6}$/.test(String(customer.pincode))) {
        return res.status(400).json({ error: "Please enter a valid 6-digit pincode." });
      }

      // Aggregate requested quantity per product ID to prevent multi-line overselling
      const requestedQtyByProduct = new Map();
      const verifiedItems = [];
      let subtotal = 0;

      for (const rawItem of items) {
        const qty = Math.max(1, Math.floor(Number(rawItem.quantity) || 1));
        const productId = String(rawItem.id || "");
        const product = await Product.findOne({ id: productId }).lean();

        if (!product) {
          return res.status(400).json({ error: `Product not found: ${rawItem.name || productId}` });
        }

        const totalRequested = (requestedQtyByProduct.get(productId) || 0) + qty;
        if (product.stock !== undefined && Number(product.stock) < totalRequested) {
          return res.status(400).json({
            error: `Only ${product.stock} piece(s) of ${product.name} available in stock.`,
          });
        }
        requestedQtyByProduct.set(productId, totalRequested);

        const selectedSize = String(rawItem.selectedSize || "");
        const selectedColor = String(rawItem.selectedColor || "");
        const { basePrice, unitPrice, bulkApplied } = getUnitPrice(product, selectedSize, qty);

        subtotal += unitPrice * qty;

        verifiedItems.push({
          id: product.id,
          name: product.name,
          category: product.category || "",
          image: product.image || "",
          price: unitPrice,
          originalPrice: basePrice,
          quantity: qty,
          selectedSize,
          selectedColor,
          bulkApplied,
          returnGiftBuilder: Boolean(rawItem.returnGiftBuilder),
          returnGiftOccasion: String(rawItem.returnGiftOccasion || ""),
        });
      }

      // Deduct stock per product ID
      for (const [productId, qty] of requestedQtyByProduct.entries()) {
        await Product.updateOne(
          { id: productId },
          { $inc: { stock: -qty } }
        );
      }

      const totals = computeOrderTotals(subtotal, body.couponCode || "");
      const isCOD = payment === "Cash on Delivery";
      const stamp = nowStamp();
      const orderId = `TRS${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

      const order = await Order.create({
        orderId,
        userEmail: req.user.email,
        userId: req.user.sub,
        customer: {
          name: String(customer.name).trim(),
          mobile: String(customer.mobile).trim(),
          email: String(customer.email).trim(),
          address: String(customer.address).trim(),
          city: String(customer.city).trim(),
          state: String(customer.state).trim(),
          pincode: String(customer.pincode).trim(),
          instructions: String(customer.instructions || "").trim(),
        },
        isGift: Boolean(body.isGift),
        giftMessage: body.isGift ? String(body.giftMessage || "").trim() : "",
        items: verifiedItems,
        ...totals,
        payment,
        paymentStatus: isCOD ? "Pending" : "Paid",
        status: "Order Placed",
        estimatedDelivery: "3–7 business days",
        date: stamp.date,
        time: stamp.time,
        paidAt: isCOD ? "" : stamp.full,
      });

      await Notification.create({
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        type: "new-order",
        title: "New Order Received! 🎉",
        message: `${order.customer.name} placed an order of ₹${order.total.toLocaleString("en-IN")}`,
        orderId: order.orderId,
        customerName: order.customer.name,
        total: order.total,
        read: false,
        date: stamp.date,
        time: stamp.time,
      });

      return res.status(201).json({ order });
    } catch {
      return res.status(500).json({ error: "Could not place order." });
    }
  });

  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const filter = req.user.role === "admin" ? {} : { userEmail: req.user.email };
      const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ orders });
    } catch {
      return res.status(500).json({ error: "Could not load orders." });
    }
  });

  app.patch("/api/orders/:orderId", requireAdmin, async (req, res) => {
    try {
      const order = await Order.findOne({ orderId: String(req.params.orderId) });
      if (!order) {
        return res.status(404).json({ error: "Order not found." });
      }

      const prevStatus = order.status;
      if (req.body?.status) {
        order.status = String(req.body.status);
      }
      if (req.body?.paymentStatus) {
        order.paymentStatus = String(req.body.paymentStatus);
        if (order.paymentStatus === "Paid" && !order.paidAt) {
          order.paidAt = nowStamp().full;
        }
      }

      // Restore stock once if order is cancelled
      if (order.status === "Cancelled" && prevStatus !== "Cancelled" && !order.stockRestored) {
        for (const item of order.items) {
          await Product.updateOne(
            { id: item.id },
            { $inc: { stock: Number(item.quantity || 0) } }
          );
        }
        order.stockRestored = true;
      }

      await order.save();
      return res.json({ order });
    } catch {
      return res.status(500).json({ error: "Could not update order." });
    }
  });

  app.delete("/api/orders/:orderId", requireAdmin, async (req, res) => {
    try {
      const deleted = await Order.findOneAndDelete({ orderId: String(req.params.orderId) });
      if (!deleted) {
        return res.status(404).json({ error: "Order not found." });
      }
      return res.json({ deleted: true, orderId: deleted.orderId });
    } catch {
      return res.status(500).json({ error: "Could not delete order." });
    }
  });

  // ==================== CUSTOM ORDERS ROUTES ====================

  app.post("/api/custom-orders", requireAuth, async (req, res) => {
    try {
      const body = req.body || {};
      const productType = String(body.productType || "").trim();
      const mobile = String(body.mobile || "").trim();
      const instructions = String(body.instructions || "").trim();

      if (!productType || !mobile || !instructions) {
        return res.status(400).json({ error: "Product type, mobile, and instructions are required." });
      }
      if (!/^\d{10}$/.test(mobile)) {
        return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
      }

      const stamp = nowStamp();
      const customOrder = await CustomOrder.create({
        id: `CUSTOM-${Date.now()}`,
        userEmail: req.user.email,
        userId: req.user.sub,
        customerName: req.user.name || String(body.customerName || ""),
        orderType: body.orderType === "Return Gift Quote" ? "Return Gift Quote" : "Custom Order",
        productType,
        occasion: String(body.occasion || "").trim(),
        quantity: body.quantity ? Number(body.quantity) : "",
        minBudget: body.minBudget ? Number(body.minBudget) : "",
        maxBudget: body.maxBudget ? Number(body.maxBudget) : "",
        size: String(body.size || "").trim(),
        nameText: String(body.nameText || "").trim(),
        themeColor: String(body.themeColor || "").trim(),
        mobile,
        instructions,
        photo: String(body.photo || ""),
        referenceImage: String(body.referenceImage || ""),
        price: 0,
        paymentAmount: 0,
        paymentStatus: "Not Set",
        status: "New Request",
        date: stamp.date,
        time: stamp.time,
      });

      await Notification.create({
        id: `custom-notif-${Date.now()}`,
        type: "new-custom-order",
        title:
          customOrder.orderType === "Return Gift Quote"
            ? "New Return Gift Quote Request 🎁"
            : "New Custom Order Request ✨",
        message: `${customOrder.customerName || "Customer"} requested a ${customOrder.productType}.`,
        customOrderId: customOrder.id,
        customerName: customOrder.customerName,
        read: false,
        date: stamp.date,
        time: stamp.time,
      });

      return res.status(201).json({ customOrder });
    } catch {
      return res.status(500).json({ error: "Could not submit custom order." });
    }
  });

  app.get("/api/custom-orders", requireAuth, async (req, res) => {
    try {
      const filter = req.user.role === "admin" ? {} : { userEmail: req.user.email };
      const customOrders = await CustomOrder.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ customOrders });
    } catch {
      return res.status(500).json({ error: "Could not load custom orders." });
    }
  });

  app.get("/api/custom-orders/:id", requireAuth, async (req, res) => {
    try {
      const customOrder = await CustomOrder.findOne({ id: String(req.params.id) }).lean();
      if (!customOrder) {
        return res.status(404).json({ error: "Custom order not found." });
      }
      if (req.user.role !== "admin" && customOrder.userEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied." });
      }
      return res.json({ customOrder });
    } catch {
      return res.status(500).json({ error: "Could not load custom order." });
    }
  });

  app.post("/api/custom-orders/:id/payment-submitted", requireAuth, async (req, res) => {
    try {
      const customOrder = await CustomOrder.findOne({ id: String(req.params.id) });
      if (!customOrder) {
        return res.status(404).json({ error: "Custom order not found." });
      }
      if (req.user.role !== "admin" && customOrder.userEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied." });
      }
      if (!customOrder.price || customOrder.price <= 0) {
        return res.status(400).json({ error: "Payment amount has not been set yet." });
      }

      const stamp = nowStamp();
      customOrder.paymentAmount = customOrder.price;
      customOrder.paymentStatus = "Payment Verification Pending";
      customOrder.paymentMethod = "UPI";
      customOrder.paymentSubmittedDate = stamp.date;
      customOrder.paymentSubmittedTime = stamp.time;
      customOrder.paymentSubmittedAt = stamp.full;
      await customOrder.save();

      await Notification.create({
        id: `custom-payment-${Date.now()}`,
        type: "custom-payment-verification",
        title: "Custom Payment Verification Required 💳",
        message: `${customOrder.customerName || "Customer"} submitted ₹${customOrder.price.toLocaleString("en-IN")} for ${customOrder.id}.`,
        customOrderId: customOrder.id,
        customerName: customOrder.customerName,
        total: customOrder.price,
        read: false,
        date: stamp.date,
        time: stamp.time,
      });

      return res.json({ customOrder });
    } catch {
      return res.status(500).json({ error: "Could not submit payment verification." });
    }
  });

  app.patch("/api/custom-orders/:id", requireAdmin, async (req, res) => {
    try {
      const customOrder = await CustomOrder.findOne({ id: String(req.params.id) });
      if (!customOrder) {
        return res.status(404).json({ error: "Custom order not found." });
      }

      if (req.body?.status) {
        customOrder.status = String(req.body.status);
      }
      if (req.body?.price !== undefined) {
        const price = Number(req.body.price);
        if (Number.isNaN(price) || price <= 0) {
          return res.status(400).json({ error: "Please enter a valid positive price." });
        }
        customOrder.price = price;
        customOrder.paymentAmount = price;
        if (customOrder.paymentStatus === "Not Set") {
          customOrder.paymentStatus = "Payment Pending";
        }
      }
      if (req.body?.paymentStatus) {
        customOrder.paymentStatus = String(req.body.paymentStatus);
      }

      await customOrder.save();
      return res.json({ customOrder });
    } catch {
      return res.status(500).json({ error: "Could not update custom order." });
    }
  });

  app.delete("/api/custom-orders/:id", requireAdmin, async (req, res) => {
    try {
      const deleted = await CustomOrder.findOneAndDelete({ id: String(req.params.id) });
      if (!deleted) {
        return res.status(404).json({ error: "Custom order not found." });
      }
      return res.json({ deleted: true, id: deleted.id });
    } catch {
      return res.status(500).json({ error: "Could not delete custom order." });
    }
  });

  // ==================== NOTIFICATIONS ROUTES ====================

  app.get("/api/notifications", requireAdmin, async (req, res) => {
    try {
      const notifications = await Notification.find({}).sort({ createdAt: -1 }).limit(50).lean();
      return res.json({ notifications });
    } catch {
      return res.status(500).json({ error: "Could not load notifications." });
    }
  });

  app.post("/api/notifications/mark-read", requireAdmin, async (req, res) => {
    try {
      await Notification.updateMany({ read: false }, { $set: { read: true } });
      const notifications = await Notification.find({}).sort({ createdAt: -1 }).limit(50).lean();
      return res.json({ notifications });
    } catch {
      return res.status(500).json({ error: "Could not mark notifications as read." });
    }
  });

  // ==================== AI ROUTES ====================

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const message = String(req.body?.message || "").trim();
      const history = Array.isArray(req.body?.history) ? req.body.history : [];
      if (!message) {
        return res.status(400).json({ error: "Please enter a message." });
      }

      const products = await Product.find({}).lean();
      const result = await chatAssistant(message, products, history);
      return res.json(result);
    } catch {
      return res.status(500).json({ error: "AI assistant is temporarily unavailable." });
    }
  });

  app.post("/api/ai/gift-finder", async (req, res) => {
    try {
      const products = await Product.find({}).lean();
      const result = await recommendReturnGifts(req.body || {}, products);
      return res.json(result);
    } catch {
      return res.status(500).json({ error: "Could not generate gift recommendations." });
    }
  });

  app.post("/api/ai/generate-description", requireAdmin, async (req, res) => {
    try {
      const name = String(req.body?.name || "").trim();
      if (!name) {
        return res.status(400).json({ error: "Product name is required." });
      }
      const result = await generateProductDescription(req.body || {});
      return res.json(result);
    } catch {
      return res.status(500).json({ error: "Could not generate description." });
    }
  });

  app.post("/api/ai/custom-idea", async (req, res) => {
    try {
      const result = await generateCustomIdea(req.body || {});
      return res.json(result);
    } catch {
      return res.status(500).json({ error: "Could not generate custom order idea." });
    }
  });

  // ==================== 404 & ERROR HANDLER ====================

  app.use((req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  return app;
}

module.exports = { createApp };
