const { getDisplayPrice, getUnitPrice } = require("./pricing");

function getAiMode() {
  return process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()
    ? "gemini"
    : "smart-local";
}

async function callGemini(systemInstruction, userPrompt) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const model = (process.env.GEMINI_MODEL || "gemini-2.0-flash").trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 700,
      },
    }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? String(text).trim() : null;
}

function summarizeProducts(products) {
  return products.slice(0, 20).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: getDisplayPrice(p),
    sizes: p.sizes || [],
    colors: p.colors || [],
    stock: p.stock,
    bestseller: Boolean(p.bestseller),
    bulk10: p.bulkRates?.[10] || Object.values(p.sizePricing || {})[0]?.bulkRates?.[10] || 0,
    bulk50: p.bulkRates?.[50] || Object.values(p.sizePricing || {})[0]?.bulkRates?.[50] || 0,
  }));
}

function scoreProductForQuery(product, queryText) {
  const q = String(queryText || "").toLowerCase();
  const name = String(product.name || "").toLowerCase();
  const category = String(product.category || "").toLowerCase();
  const desc = String(product.description || "").toLowerCase();
  const tags = Array.isArray(product.tags) ? product.tags.join(" ").toLowerCase() : "";

  const tokens = q
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);

  let score = 0;

  const synonyms = {
    wedding: ["varmala", "frame", "pooja", "gift", "couple", "anniversary"],
    shaadi: ["varmala", "frame", "pooja", "gift", "couple", "shubh"],
    diwali: ["pooja", "shubh labh", "tealight", "diya", "festive"],
    birthday: ["keychain", "frame", "clock", "gift", "coaster"],
    anniversary: ["frame", "varmala", "clock", "couple", "photo"],
    bulk: ["keychain", "coaster", "tealight", "shubh labh", "return"],
    return: ["keychain", "coaster", "tealight", "shubh labh", "pooja"],
    home: ["clock", "coaster", "tray", "decor", "frame"],
    wall: ["clock", "frame", "decor", "name"],
    pooja: ["pooja", "thali", "shubh labh", "tealight", "diya"],
    mandir: ["pooja", "shubh labh", "tealight"],
    couple: ["frame", "varmala", "keychain", "photo"],
  };

  for (const token of tokens) {
    if (name.includes(token)) score += 6;
    if (category.includes(token)) score += 5;
    if (tags.includes(token)) score += 4;
    if (desc.includes(token)) score += 2;

    if (synonyms[token]) {
      for (const syn of synonyms[token]) {
        if (name.includes(syn) || category.includes(syn) || tags.includes(syn)) {
          score += 3;
        }
      }
    }
  }

  // Budget parsing e.g. "under 500", "below 300"
  const budgetMatch = q.match(/(?:under|below|within|max|<=?)\s*(?:rs\.?|₹|inr)?\s*(\d{2,5})/i);
  if (budgetMatch) {
    const maxBudget = Number(budgetMatch[1]);
    const price = getDisplayPrice(product);
    if (price > 0 && price <= maxBudget) {
      score += 4;
    } else if (price > maxBudget) {
      score -= 3;
    }
  }

  if (product.bestseller) score += 1;
  if (Number(product.stock || 0) > 0) score += 1;

  return score;
}

function pickRecommendedProducts(products, queryText, limit = 3) {
  const scored = products
    .map((p) => ({ product: p, score: scoreProductForQuery(p, queryText) }))
    .sort((a, b) => b.score - a.score);

  const positive = scored.filter((item) => item.score > 1).slice(0, limit);
  const chosen = positive.length > 0 ? positive : scored.slice(0, limit);

  return chosen.map(({ product }) => ({
    id: product.id,
    name: product.name,
    category: product.category,
    price: getDisplayPrice(product),
    image: product.image || "",
    bestseller: Boolean(product.bestseller),
    stock: product.stock,
  }));
}

async function chatAssistant(message, products, history = []) {
  const cleanMessage = String(message || "").trim();
  const recommendations = pickRecommendedProducts(products, cleanMessage, 3);
  const mode = getAiMode();

  if (mode === "gemini") {
    try {
      const catalogText = JSON.stringify(summarizeProducts(products));
      const historyText = history
        .slice(-4)
        .map((m) => `${m.role === "user" ? "Customer" : "Assistant"}: ${m.text}`)
        .join("\n");

      const systemPrompt =
        "You are Resin AI, the warm, friendly shopping assistant for 'Resinera' (handmade resin art & personalized gifts in India, currency ₹ INR). " +
        "Reply concisely (2-5 sentences or short bullets). Match the user's language (English or Hinglish). " +
        "Active coupons: FIRST10 (10% off any order), RESIN15 (15% off on ₹1,500+). Free delivery on orders ₹999+ (otherwise ₹99). Delivery takes 3–7 business days Pan India. " +
        "Only mention real products from the catalog provided. Encourage Return Gift Builder for bulk orders (MOQ 10 pcs) and Custom Orders for bespoke pieces.";

      const userPrompt = `Catalog:\n${catalogText}\n\nRecent chat:\n${historyText}\n\nCustomer: ${cleanMessage}`;
      const reply = await callGemini(systemPrompt, userPrompt);

      if (reply) {
        return { reply, products: recommendations, mode: "gemini" };
      }
    } catch {
      // Fall back to local engine gracefully
    }
  }

  // Smart Local Resin AI Engine
  const q = cleanMessage.toLowerCase();
  const isHinglish = /\b(hai|hain|kya|chahiye|batao|gift|shaadi|diwali|kaise|kitna|kitne|sasta|best|mera|mujhe|bhi|ke liye|rupaye)\b/i.test(cleanMessage);

  let reply = "";

  if (/coupon|discount|offer|code|promo|sale/.test(q)) {
    reply = isHinglish
      ? "Aap ye active coupon codes checkout par use kar sakte hain:\n• **FIRST10** — 10% OFF kisi bhi order par\n• **RESIN15** — 15% OFF ₹1,500+ ke orders par\nPlus ₹999+ ke orders par **FREE delivery** milti hai!"
      : "You can apply these active coupon codes at checkout:\n• **FIRST10** — 10% OFF any order\n• **RESIN15** — 15% OFF on orders ₹1,500+\nPlus you get **FREE delivery** on orders ₹999 and above!";
  } else if (/delivery|shipping|track|order|days|pan india/.test(q)) {
    reply = isHinglish
      ? "Hum **Pan India delivery** karte hain! Standard shipping 3–7 business days me pahunch jaati hai. ₹999+ ke orders par delivery **FREE** hai (varna ₹99). Apna order track karne ke liye **My Orders** page check karein."
      : "We offer **Pan India delivery** in 3–7 business days! Shipping is **FREE** on orders ₹999+ (otherwise ₹99). You can track every order live from the **My Orders** page.";
  } else if (/care|clean|wash|maintain|yellow/.test(q)) {
    reply =
      "To keep your handmade resin piece glossy and crystal clear:\n• Wipe gently with a soft dry microfiber cloth\n• Avoid direct harsh sunlight & perfumes/chemicals\n• Keep away from extreme heat or boiling mugs on thin coasters\n• Never soak in water or use abrasive scrubbers.";
  } else if (/custom|personaliz|photo|name|varmala/.test(q)) {
    reply = isHinglish
      ? "Ji bilkul! Hum fully customized resin pieces banate hain — jaise Varmala Preservation, Photo Frames, Name Clocks, aur personalized Keychains. **Custom Orders** page par apni photo/reference upload karein aur apni theme likhein — hum AI idea helper se likhne me bhi help karte hain!"
      : "Absolutely! We specialize in personalized resin creations including Varmala Preservation, Photo Frames, Name Clocks, and custom Keychains. Head to **Custom Orders** to upload your photo or reference design and choose your theme colors.";
  } else if (/return|bulk|wedding|shaadi|diwali|event|moq|baby shower|corporate/.test(q)) {
    const recNames = recommendations.map((r) => `**${r.name}** (from ₹${r.price})`).join(", ");
    reply = isHinglish
      ? `Return gifts & bulk orders ke liye hamare paas special tier pricing hai (10, 50, 100, 200+ pcs)! Mere top picks: ${recNames || "Keychains, Coasters & Tealight Holders"}. Exact budget filter aur AI savings check karne ke liye **Return Gift Builder** try karein!`
      : `For return gifts and bulk events, we offer automatic wholesale tier pricing at **10, 50, 100 & 200+ pieces**! Top recommendations: ${recNames || "Keychains, Coasters & Tealight Holders"}. Try our **Return Gift Builder** to filter by exact budget and quantity.`;
  } else if (/hi|hello|hey|namaste|hlo/.test(q)) {
    reply = isHinglish
      ? "Namaste! Main **Resin AI** hoon, Resinera ka smart shopping assistant. Aap mujhse gift recommendations, bulk/return gift pricing, coupon codes, ya custom orders ke baare me pooch sakte hain. Bataiye, kya dhoond rahe hain?"
      : "Hi there! I'm **Resin AI**, your shopping assistant at Resinera. Ask me for gift ideas, budget recommendations, bulk return gift rates, coupon codes, or custom order tips!";
  } else if (recommendations.length > 0) {
    const listText = recommendations
      .map((r) => `• **${r.name}** (${r.category}) — ₹${Number(r.price).toLocaleString("en-IN")}`)
      .join("\n");
    reply = isHinglish
      ? `Aapki requirement ke hisaab se ye handcrafted resin pieces sabse best rahenge:\n${listText}\nKisi bhi product par click karke size, color aur bulk rates dekh sakte hain!`
      : `Here are my top handmade resin picks based on what you asked:\n${listText}\nClick any item below to view sizes, colors, and bulk discounts!`;
  } else {
    reply =
      "I'd love to help you find the perfect handmade resin creation! Tell me the occasion (e.g. Diwali, wedding, birthday), your budget, or whether you need a custom piece or bulk return gifts.";
  }

  return {
    reply,
    products: recommendations,
    mode: "smart-local",
  };
}

async function recommendReturnGifts({ occasion, quantity, minBudget, maxBudget, productType }, products) {
  const qty = Math.max(1, Number(quantity) || 10);
  const minB = Number(minBudget) || 0;
  const maxB = Number(maxBudget) || 100000;
  const typeFilter = String(productType || "Any").toLowerCase();

  const evaluated = products
    .map((p) => {
      const { basePrice, unitPrice, bulkApplied } = getUnitPrice(p, "", qty);
      const savings = Math.max(0, (basePrice - unitPrice) * qty);
      const score = scoreProductForQuery(p, `${occasion || ""} ${productType || ""}`);
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        image: p.image || "",
        stock: p.stock,
        basePrice,
        unitPrice,
        totalPrice: unitPrice * qty,
        savings,
        bulkApplied,
        score,
        inBudget: unitPrice >= minB && unitPrice <= maxB,
        inStock: p.stock === undefined || p.stock === null || Number(p.stock) >= qty,
        matchesType:
          typeFilter === "any" ||
          String(p.category || "").toLowerCase().includes(typeFilter) ||
          String(p.name || "").toLowerCase().includes(typeFilter),
      };
    })
    .filter((item) => item.matchesType && item.inStock);

  const inBudget = evaluated.filter((item) => item.inBudget).sort((a, b) => b.score - a.score || a.unitPrice - b.unitPrice);
  const picks = (inBudget.length > 0 ? inBudget : evaluated.sort((a, b) => Math.abs(a.unitPrice - maxB) - Math.abs(b.unitPrice - maxB))).slice(0, 4);

  const mode = getAiMode();
  let summary = "";

  if (mode === "gemini" && picks.length > 0) {
    try {
      const prompt =
        `Occasion: ${occasion}\nQuantity: ${qty}\nBudget per gift: ₹${minB}-₹${maxB}\n` +
        `Top matches:\n${picks.map((p) => `- ${p.name} (${p.category}): ₹${p.unitPrice}/pc, total ₹${p.totalPrice}, saves ₹${p.savings}`).join("\n")}\n` +
        `Write a crisp 2-3 sentence recommendation explaining why these fit this occasion and highlight bulk savings. Mention coupon RESIN15 if total >= ₹1500.`;
      summary = (await callGemini("You are a helpful return-gift stylist for Resinera in India.", prompt)) || "";
    } catch {
      summary = "";
    }
  }

  if (!summary) {
    if (picks.length === 0) {
      summary = `No exact in-stock match for ${qty} pcs between ₹${minB}–₹${maxB}. Try widening your budget or submit a Custom Return Gift Quote and we'll craft one specially for your ${occasion || "event"}!`;
    } else {
      const top = picks[0];
      const exactLabel = inBudget.length > 0 ? "within your budget" : "closest to your budget";
      const savingsNote = top.savings > 0 ? ` You save ₹${top.savings.toLocaleString("en-IN")} with automatic bulk pricing!` : "";
      const couponNote = top.totalPrice >= 1500 ? " Apply **RESIN15** at checkout for an extra 15% off." : " Apply **FIRST10** at checkout for 10% off.";
      summary = `For **${occasion || "your event"}** (${qty} pcs), I recommend **${top.name}** at ₹${top.unitPrice}/pc (${exactLabel}).${savingsNote}${couponNote}`;
    }
  }

  return {
    summary,
    exactMatchCount: inBudget.length,
    recommendations: picks,
    mode,
  };
}

async function generateProductDescription({ name, category, sizes, colors, price }) {
  const cleanName = String(name || "").trim();
  const cleanCat = String(category || "Resin Handmade").trim();
  const sizeList = Array.isArray(sizes)
    ? sizes.join(", ")
    : String(sizes || "").trim();
  const colorList = Array.isArray(colors)
    ? colors.join(", ")
    : String(colors || "").trim();

  const mode = getAiMode();
  if (mode === "gemini") {
    try {
      const prompt =
        `Write a warm, premium, SEO-friendly e-commerce product description (3-4 sentences) for a handmade Indian resin store.\n` +
        `Product: ${cleanName}\nCategory: ${cleanCat}\nSizes: ${sizeList || "Standard"}\nColors: ${colorList || "Custom shades"}\nStarting Price: ₹${price || "custom"}\n` +
        `Do not use markdown headings or quotes.`;
      const reply = await callGemini("You write concise, compelling product copy for Resinera.", prompt);
      if (reply) {
        const tags = [cleanCat, ...cleanName.split(/\s+/), "handmade", "resin", "gift", "customized"]
          .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ""))
          .filter((t, i, arr) => t.length >= 3 && arr.indexOf(t) === i)
          .slice(0, 8);
        return { description: reply, tags, mode: "gemini" };
      }
    } catch {
      // Fallback below
    }
  }

  const parts = [
    `Elevate your special moments with our handcrafted ${cleanName}, thoughtfully made in the ${cleanCat} collection using crystal-clear premium epoxy resin and artisanal finishes.`,
  ];

  if (colorList) {
    parts.push(`Available in ${colorList} shades, each piece is poured by hand for a one-of-a-kind glossy look.`);
  } else {
    parts.push(`Every piece is individually poured by hand with delicate accents for a truly unique glossy finish.`);
  }

  if (sizeList) {
    parts.push(`Offered in ${sizeList} to suit gifting, home styling, or festive occasions.`);
  } else {
    parts.push(`Ideal for thoughtful gifting, festive celebrations, and timeless keepsakes.`);
  }

  parts.push(`Ships safely across India with careful protective packaging. Bulk customization is available for weddings, Diwali, and return gifts.`);

  const tags = [cleanCat, ...cleanName.split(/\s+/), "handmade", "resin", "personalized", "gift"]
    .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .filter((t, i, arr) => t.length >= 3 && arr.indexOf(t) === i)
    .slice(0, 8);

  return {
    description: parts.join(" "),
    tags,
    mode: "smart-local",
  };
}

async function generateCustomIdea({ productType, occasion, themeColor, nameText }) {
  const type = String(productType || "Customized Resin Gift").trim();
  const occ = String(occasion || "a special occasion").trim();
  const theme = String(themeColor || "").trim();
  const text = String(nameText || "").trim();

  const paletteSuggestions = {
    "Varmala Preservation": "Translucent clear resin with dried garland petals, champagne gold flakes & pearl border",
    "Photo Frame": "Blush rose pink, ivory white & gold foil edges with dried baby's breath flowers",
    "Resin Clock": "Ocean teal, pearl white & metallic gold Roman numerals",
    "Pooja Thali": "Royal maroon/ivory base with gold foil rim, pearl beads & Shubh Labh accents",
    "Resin Coaster": "Emerald marble or lilac pastel with gilded gold-painted rims",
    "Resin Keychain": "Crystal clear with real pressed daisy petals, gold leaf & custom tassel",
    "Return Gift": "Elegant pastel pearl or festive saffron-gold mini keepsakes with thank-you tag",
  };

  const suggestedTheme = theme || paletteSuggestions[type] || "Pearl white, dusty rose & delicate gold flakes";
  const suggestedSize =
    type === "Resin Clock"
      ? "12 inch"
      : type === "Varmala Preservation"
      ? "10x12 inch"
      : type === "Photo Frame"
      ? "8x10 inch"
      : type === "Pooja Thali"
      ? "10 inch"
      : type === "Resin Coaster"
      ? "4 inch (set of 4)"
      : "Standard";

  const mode = getAiMode();
  let instructions = "";

  if (mode === "gemini") {
    try {
      const prompt =
        `Help a customer write a clear custom order brief (2-3 sentences) for Resinera.\n` +
        `Product: ${type}\nOccasion: ${occ}\nTheme: ${suggestedTheme}\nText/Name: ${text || "none"}`;
      instructions = (await callGemini("You help customers describe custom handmade resin orders clearly.", prompt)) || "";
    } catch {
      instructions = "";
    }
  }

  if (!instructions) {
    instructions =
      `I would love a handcrafted ${type} designed for ${occ} in a ${suggestedTheme} theme.` +
      (text ? ` Please add the text "${text}" in elegant metallic gold lettering centered cleanly.` : ` Please include delicate gold leaf flakes and a glossy bubble-free finish.`) +
      ` Please share a quick layout preview before final resin pouring so I can confirm the placement.`;
  }

  return {
    suggestedTheme,
    suggestedSize,
    instructions,
    estimatedRange:
      type === "Varmala Preservation"
        ? "₹1,499 – ₹2,999"
        : type === "Resin Clock"
        ? "₹999 – ₹1,899"
        : type === "Photo Frame"
        ? "₹599 – ₹1,299"
        : type === "Pooja Thali"
        ? "₹699 – ₹1,399"
        : type === "Resin Keychain"
        ? "₹120 – ₹249"
        : "₹299 – ₹999",
    mode,
  };
}

module.exports = {
  getAiMode,
  chatAssistant,
  recommendReturnGifts,
  generateProductDescription,
  generateCustomIdea,
};
