import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User";
import Product from "../src/models/Porduct";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const seedProducts = [
  {
    name: "Apex Pro 15 Smartphone",
    description:
      "Flagship 5G smartphone with a 6.7-inch AMOLED display, 50MP triple camera system, and all-day fast-charging battery.",
    price: 799,
    stock: 25,
    category: "electronics",
    subCategory: "mobile",
    brand: "ApexTech",
    images: [
      "https://picsum.photos/seed/apex-phone-1/600/600",
      "https://picsum.photos/seed/apex-phone-2/600/600",
    ],
    variants: [
      { name: "Storage", value: "128GB - Midnight" },
      { name: "Storage", value: "256GB - Silver" },
    ],
    rating: 4.6,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "NovaBook Air 14 Laptop",
    description:
      "Ultra-thin aluminum laptop powered by an 8-core processor, 16GB RAM, and 512GB NVMe SSD for effortless multitasking.",
    price: 1149,
    stock: 14,
    category: "electronics",
    subCategory: "laptops",
    brand: "NovaTech",
    images: [
      "https://picsum.photos/seed/novabook-1/600/600",
      "https://picsum.photos/seed/novabook-2/600/600",
    ],
    variants: [
      { name: "Config", value: "16GB / 512GB - Space Gray" },
      { name: "Config", value: "32GB / 1TB - Silver" },
    ],
    rating: 4.8,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Pulse ANC Wireless Headphones",
    description:
      "Over-ear Bluetooth headphones with adaptive active noise cancellation, 40-hour battery life, and plush memory foam cushions.",
    price: 199,
    stock: 40,
    category: "electronics",
    subCategory: "audio",
    brand: "SoundWave",
    images: [
      "https://picsum.photos/seed/pulse-anc-1/600/600",
      "https://picsum.photos/seed/pulse-anc-2/600/600",
    ],
    variants: [
      { name: "Color", value: "Matte Black" },
      { name: "Color", value: "Warm Sand" },
    ],
    rating: 4.5,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "EchoMini Bluetooth Speaker",
    description:
      "Compact waterproof portable speaker with 360-degree stereo sound and 12-hour playtime.",
    price: 69,
    stock: 4,
    category: "electronics",
    subCategory: "audio",
    brand: "SoundWave",
    images: ["https://picsum.photos/seed/echomini-1/600/600"],
    variants: [
      { name: "Color", value: "Charcoal" },
      { name: "Color", value: "Ocean Blue" },
    ],
    rating: 4.3,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "PixelTab 11 Tablet",
    description:
      "Lightweight 11-inch tablet with stylus support, crisp 120Hz display, and quad speakers for work and streaming.",
    price: 449,
    stock: 18,
    category: "electronics",
    subCategory: "mobile",
    brand: "ApexTech",
    images: ["https://picsum.photos/seed/pixeltab-1/600/600"],
    variants: [
      { name: "Storage", value: "128GB Wi-Fi" },
      { name: "Storage", value: "256GB Wi-Fi" },
    ],
    rating: 4.4,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Classic Oxford Cotton Shirt",
    description:
      "Tailored long-sleeve button-down shirt crafted from breathable 100% organic cotton for everyday comfort.",
    price: 55,
    stock: 50,
    category: "fashion",
    subCategory: "mens",
    brand: "UrbanLoom",
    images: [
      "https://picsum.photos/seed/oxford-shirt-1/600/600",
      "https://picsum.photos/seed/oxford-shirt-2/600/600",
    ],
    variants: [
      { name: "Size", value: "M - Sky Blue" },
      { name: "Size", value: "L - Sky Blue" },
      { name: "Size", value: "XL - White" },
    ],
    rating: 4.2,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Merino Wool Crewneck Sweater",
    description:
      "Soft, temperature-regulating merino wool sweater with ribbed cuffs and a timeless slim silhouette.",
    price: 95,
    stock: 22,
    category: "fashion",
    subCategory: "mens",
    brand: "UrbanLoom",
    images: ["https://picsum.photos/seed/merino-sweater-1/600/600"],
    variants: [
      { name: "Size", value: "M - Charcoal" },
      { name: "Size", value: "L - Navy" },
    ],
    rating: 4.7,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Linen Wrap Midi Dress",
    description:
      "Breezy linen-blend midi dress featuring an adjustable waist tie and side pockets for effortless warm-weather style.",
    price: 89,
    stock: 30,
    category: "fashion",
    subCategory: "womens",
    brand: "AtelierAura",
    images: ["https://picsum.photos/seed/linen-dress-1/600/600"],
    variants: [
      { name: "Size", value: "S - Terracotta" },
      { name: "Size", value: "M - Olive" },
      { name: "Size", value: "L - Cream" },
    ],
    rating: 4.6,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Tailored Trench Coat",
    description:
      "Water-resistant cotton gabardine trench coat with storm flaps, belted waist, and smooth satin lining.",
    price: 165,
    stock: 3,
    category: "fashion",
    subCategory: "womens",
    brand: "AtelierAura",
    images: ["https://picsum.photos/seed/trench-coat-1/600/600"],
    variants: [
      { name: "Size", value: "S - Camel" },
      { name: "Size", value: "M - Camel" },
    ],
    rating: 4.9,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Nordic Oak Desk Lamp",
    description:
      "Minimalist LED desk lamp with solid oak arm, touch dimmer, and warm-to-cool color temperature control.",
    price: 75,
    stock: 28,
    category: "home",
    subCategory: "decor",
    brand: "HearthCraft",
    images: ["https://picsum.photos/seed/oak-lamp-1/600/600"],
    variants: [
      { name: "Finish", value: "Natural Oak / White" },
      { name: "Finish", value: "Walnut / Black" },
    ],
    rating: 4.5,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Ergonomic Mesh Office Chair",
    description:
      "Breathable lumbar-support office chair with adjustable armrests, tilt lock, and smooth-rolling casters.",
    price: 289,
    stock: 10,
    category: "home",
    subCategory: "furniture",
    brand: "HearthCraft",
    images: ["https://picsum.photos/seed/mesh-chair-1/600/600"],
    variants: [
      { name: "Color", value: "Graphite" },
      { name: "Color", value: "Slate Gray" },
    ],
    rating: 4.7,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Ceramic Pour-Over Coffee Set",
    description:
      "Hand-glazed stoneware dripper and matching carafe for brewing clean, aromatic filter coffee at home.",
    price: 48,
    stock: 35,
    category: "home",
    subCategory: "decor",
    brand: "KintoHome",
    images: ["https://picsum.photos/seed/coffee-set-1/600/600"],
    variants: [
      { name: "Color", value: "Speckled Cream" },
      { name: "Color", value: "Matte Slate" },
    ],
    rating: 4.8,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Chrono Minimalist Leather Watch",
    description:
      "Japanese quartz timepiece with sapphire crystal glass, stainless steel case, and vegetable-tanned leather strap.",
    price: 145,
    stock: 19,
    category: "accessories",
    subCategory: "watches",
    brand: "Vespera",
    images: ["https://picsum.photos/seed/chrono-watch-1/600/600"],
    variants: [
      { name: "Strap", value: "Tan Leather / Silver" },
      { name: "Strap", value: "Black Leather / Gold" },
    ],
    rating: 4.6,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Commuter Canvas Backpack",
    description:
      "Weatherproof waxed-canvas backpack with padded 16-inch laptop sleeve, hidden passport pocket, and leather trim.",
    price: 110,
    stock: 20,
    category: "accessories",
    subCategory: "bags",
    brand: "TrailCraft",
    images: ["https://picsum.photos/seed/canvas-bag-1/600/600"],
    variants: [
      { name: "Color", value: "Olive Green" },
      { name: "Color", value: "Charcoal" },
    ],
    rating: 4.5,
    numReviews: 0,
    isActive: true,
  },
];

async function seed() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in .env.local");
  }

  await mongoose.connect(uri);

  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  await User.findOneAndUpdate(
    { email: "admin@novamart.com" },
    {
      $setOnInsert: {
        name: "Store Admin",
        email: "admin@novamart.com",
        password: adminPasswordHash,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );

  const userPasswordHash = await bcrypt.hash("User@12345", 10);
  await User.findOneAndUpdate(
    { email: "user@novamart.com" },
    {
      $setOnInsert: {
        name: "Demo Customer",
        email: "user@novamart.com",
        password: userPasswordHash,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );

  let inserted = 0;
  for (const item of seedProducts) {
    const existing = await Product.findOne({ name: item.name }).lean();
    if (!existing) {
      await Product.create(item);
      inserted += 1;
    }
  }

  console.log(`Seed complete. Inserted ${inserted} new products.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
