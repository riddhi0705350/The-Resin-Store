require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Product = require("./models/Product");
const { hashPassword } = require("./utils/auth");

function makeArtworkSvg(title, subtitle, c1, c2, accent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="30%" cy="25%" r="60%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#bg)"/>
    <circle cx="480" cy="120" r="140" fill="${accent}" opacity="0.22"/>
    <circle cx="110" cy="490" r="160" fill="${accent}" opacity="0.18"/>
    <rect x="64" y="64" width="472" height="472" rx="44" fill="url(#glow)" stroke="#ffffff" stroke-opacity="0.7" stroke-width="3"/>
    <circle cx="300" cy="245" r="88" fill="#ffffff" fill-opacity="0.7" stroke="${accent}" stroke-width="4" stroke-opacity="0.45"/>
    <circle cx="300" cy="245" r="56" fill="${accent}" fill-opacity="0.22"/>
    <text x="300" y="256" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="${accent}" font-weight="bold">R</text>
    <text x="300" y="388" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#3b2929" font-weight="700">${title}</text>
    <text x="300" y="428" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#705c5c">${subtitle}</text>
    <text x="300" y="486" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="3" fill="${accent}">HANDMADE WITH LOVE</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const SAMPLE_PRODUCTS = [
  {
    id: "prod-floral-frame",
    name: "Blush Floral Resin Photo Frame",
    category: "Frames",
    price: 699,
    sizes: ["6 inch", "8 inch", "10 inch"],
    sizePricing: {
      "6 inch": { price: 699, bulkRates: { 10: 599, 50: 549, 100: 499, 200: 449 } },
      "8 inch": { price: 899, bulkRates: { 10: 799, 50: 729, 100: 669, 200: 619 } },
      "10 inch": { price: 1199, bulkRates: { 10: 1049, 50: 969, 100: 899, 200: 849 } },
    },
    colors: ["Rose Pink", "Pearl White", "Gold Foil"],
    description:
      "Handcrafted crystal-clear resin photo frame adorned with real pressed flowers, delicate gold leaf flakes, and a glossy mirror finish. Perfect for birthdays, anniversaries, and wedding keepsakes.",
    stock: 45,
    bestseller: true,
    image: makeArtworkSvg("Floral Photo Frame", "Real Pressed Flowers & Gold", "#fdece8", "#f3d5d1", "#8f5963"),
    tags: ["frame", "photo", "wedding", "anniversary", "birthday", "floral", "customized"],
    rating: 5,
    reviews: [
      {
        userName: "Riya Sharma",
        userEmail: "riya@example.com",
        rating: 5,
        comment: "Absolutely gorgeous finish! Looks even better in person.",
      },
    ],
  },
  {
    id: "prod-initial-keychain",
    name: "Personalized Alphabet Resin Keychain",
    category: "Keychains",
    price: 149,
    sizes: ["2 inch", "3 inch"],
    sizePricing: {
      "2 inch": { price: 149, bulkRates: { 10: 120, 50: 105, 100: 95, 200: 85 } },
      "3 inch": { price: 199, bulkRates: { 10: 165, 50: 145, 100: 130, 200: 115 } },
    },
    colors: ["Lavender", "Blush Pink", "Ocean Blue", "Gold Clear"],
    description:
      "Cute handmade alphabet resin keychain with dried petals, fine shimmer, gold keyring, and optional tassel. A favorite affordable pick for birthdays, bridal showers, and bulk return gifts.",
    stock: 250,
    bestseller: true,
    image: makeArtworkSvg("Alphabet Keychain", "Custom Name & Dried Petals", "#f7eef8", "#e8d5ea", "#7b4b7b"),
    tags: ["keychain", "return", "bulk", "birthday", "gift", "customized"],
    rating: 5,
    reviews: [
      {
        userName: "Ananya Verma",
        userEmail: "ananya@example.com",
        rating: 5,
        comment: "Ordered 50 pcs for my sister's wedding return gifts — everyone loved them!",
      },
    ],
  },
  {
    id: "prod-ocean-clock",
    name: "Luxury Ocean Wave Resin Clock",
    category: "Clocks",
    price: 1299,
    sizes: ["10 inch", "12 inch"],
    sizePricing: {
      "10 inch": { price: 1299, bulkRates: { 10: 1099, 50: 999, 100: 929, 200: 879 } },
      "12 inch": { price: 1599, bulkRates: { 10: 1399, 50: 1299, 100: 1199, 200: 1129 } },
    },
    colors: ["Ocean Teal", "Emerald Gold", "Ivory Marble"],
    description:
      "Statement handmade wall clock featuring layered ocean wave pigments, metallic gold Roman numerals, and a silent sweep quartz movement. Ideal for living rooms and housewarming gifts.",
    stock: 25,
    bestseller: true,
    image: makeArtworkSvg("Ocean Wave Clock", "Silent Quartz • Gold Numerals", "#e7f4f4", "#cfe6e7", "#3d6e73"),
    tags: ["clock", "wall", "decor", "housewarming", "home", "ocean"],
    rating: 4.9,
    reviews: [],
  },
  {
    id: "prod-geode-coasters",
    name: "Gold-Rim Geode Resin Coaster Set",
    category: "Coasters",
    price: 399,
    sizes: ["4 inch"],
    sizePricing: {
      "4 inch": { price: 399, bulkRates: { 10: 329, 50: 279, 100: 249, 200: 219 } },
    },
    colors: ["Rose Quartz", "Pearl Marble", "Sage Gold"],
    description:
      "Set of 2 heat-resistant handmade resin coasters with metallic gold painted edges and shimmering quartz crystals. Great for coffee tables, office desks, and festive gifting.",
    stock: 120,
    bestseller: true,
    image: makeArtworkSvg("Geode Coasters", "Gold Rim • Heat Resistant", "#fcf5ea", "#f0e1c9", "#9b6d3c"),
    tags: ["coaster", "home", "decor", "return", "bulk", "office", "gift"],
    rating: 4.8,
    reviews: [],
  },
  {
    id: "prod-pooja-thali",
    name: "Royal Marigold Resin Pooja Thali",
    category: "Pooja",
    price: 749,
    sizes: ["8 inch", "10 inch", "12 inch"],
    sizePricing: {
      "8 inch": { price: 749, bulkRates: { 10: 649, 50: 579, 100: 529, 200: 489 } },
      "10 inch": { price: 949, bulkRates: { 10: 829, 50: 749, 100: 689, 200: 639 } },
      "12 inch": { price: 1199, bulkRates: { 10: 1049, 50: 949, 100: 879, 200: 819 } },
    },
    colors: ["Maroon Gold", "Pearl White", "Saffron Gold"],
    description:
      "Festive handcrafted resin pooja thali embellished with pearl borders, gold foil accents, and attached katoris. Crafted for Diwali, Rakhi, Karwa Chauth, and mandir decor.",
    stock: 60,
    bestseller: false,
    image: makeArtworkSvg("Resin Pooja Thali", "Pearl Border & Gold Foil", "#fff1e6", "#f7d4be", "#a34f38"),
    tags: ["pooja", "diwali", "festive", "thali", "wedding", "mandir"],
    rating: 5,
    reviews: [],
  },
  {
    id: "prod-shubh-labh",
    name: "Kundan Pearl Shubh Labh Hangings",
    category: "Shubh Labh",
    price: 199,
    sizes: ["3 inch", "4 inch"],
    sizePricing: {
      "3 inch": { price: 199, bulkRates: { 10: 155, 50: 135, 100: 120, 200: 105 } },
      "4 inch": { price: 249, bulkRates: { 10: 199, 50: 175, 100: 155, 200: 139 } },
    },
    colors: ["Crimson Gold", "Ivory Gold", "Blush Gold"],
    description:
      "Elegant handcrafted Shubh Labh pair made with luminous resin, tiny pearls, and golden lettering. One of our most requested Diwali and Griha Pravesh return gifts.",
    stock: 220,
    bestseller: false,
    image: makeArtworkSvg("Shubh Labh Pair", "Festive Pearl & Gold Decor", "#fef0ec", "#f4d2c6", "#9a4741"),
    tags: ["shubh labh", "diwali", "pooja", "return", "bulk", "festive"],
    rating: 4.9,
    reviews: [],
  },
  {
    id: "prod-tealight-holder",
    name: "Lotus Glow Resin Tealight Holder",
    category: "Tealight Holders",
    price: 179,
    sizes: ["3 inch", "4 inch"],
    sizePricing: {
      "3 inch": { price: 179, bulkRates: { 10: 139, 50: 119, 100: 105, 200: 95 } },
      "4 inch": { price: 229, bulkRates: { 10: 179, 50: 155, 100: 139, 200: 125 } },
    },
    colors: ["Rose Gold", "Amber Gold", "Crystal Pearl"],
    description:
      "Delicate lotus-shaped resin tealight candle holder that radiates a warm golden glow. Lightweight, reusable, and perfect for Diwali hampers, baby showers, and corporate events.",
    stock: 300,
    bestseller: false,
    image: makeArtworkSvg("Lotus Tealight", "Warm Festive Glow • Bulk Ready", "#fff6e5", "#f5dfb8", "#a4722f"),
    tags: ["tealight", "diya", "diwali", "return", "bulk", "festive", "decor"],
    rating: 5,
    reviews: [],
  },
  {
    id: "prod-varmala-block",
    name: "Wedding Varmala Preservation Block",
    category: "Varmala",
    price: 1999,
    sizes: ["8 inch", "10 inch", "12 inch"],
    sizePricing: {
      "8 inch": { price: 1999, bulkRates: { 10: 1799, 50: 1699, 100: 1599, 200: 1499 } },
      "10 inch": { price: 2499, bulkRates: { 10: 2299, 50: 2149, 100: 1999, 200: 1899 } },
      "12 inch": { price: 2999, bulkRates: { 10: 2749, 50: 2599, 100: 2449, 200: 2299 } },
    },
    colors: ["Crystal Clear", "Soft Pearl", "Gold Leaf"],
    description:
      "Preserve your precious wedding varmala flowers forever inside a UV-resistant, bubble-free heirloom resin block with custom couple names and wedding date.",
    stock: 20,
    bestseller: false,
    image: makeArtworkSvg("Varmala Keepsake", "Forever Wedding Preservation", "#faf0f2", "#eed6db", "#824552"),
    tags: ["varmala", "wedding", "anniversary", "couple", "preservation", "customized"],
    rating: 5,
    reviews: [],
  },
];

async function seedDatabase({ closeConnection = false } = {}) {
  if (mongoose.connection.readyState === 0) {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/resin-store";
    await mongoose.connect(uri);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@theresinstore.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@12345";

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: "Store Admin",
      email: adminEmail,
      mobile: "9999999999",
      passwordHash: hashPassword(adminPassword),
      role: "admin",
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  let insertedProducts = 0;
  let updatedArtwork = 0;
  for (const prod of SAMPLE_PRODUCTS) {
    const exists = await Product.findOne({ id: prod.id });
    if (!exists) {
      await Product.create(prod);
      insertedProducts += 1;
    } else if (
      typeof exists.image === "string" &&
      exists.image.includes("%3ETRS%3C%2Ftext%3E")
    ) {
      exists.image = prod.image;
      await exists.save();
      updatedArtwork += 1;
    }
  }

  console.log(
    `Seed complete. Added ${insertedProducts} new product(s), updated ${updatedArtwork} artwork(s).`
  );

  if (closeConnection) {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedDatabase({ closeConnection: true })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed error:", err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase, SAMPLE_PRODUCTS };
