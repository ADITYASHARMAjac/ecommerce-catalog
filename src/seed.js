const mongoose = require("mongoose");
const Product = require("./models/Product");
require("dotenv").config();

const sampleProducts = [
  {
    name: "Premium Headphones",
    category: "Electronics",
    description: "High-quality wireless headphones with noise cancellation",
    variants: [
      { sku: "HP-BL-001", color: "Black", price: 199.99, stock: 15 },
      { sku: "HP-WH-001", color: "White", price: 209.99, stock: 8 },
    ],
    reviews: [
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d1"),
        rating: 5,
        comment: "Excellent sound quality",
      },
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d2"),
        rating: 4,
        comment: "Very comfortable for long use",
      },
    ],
  },
  {
    name: "Running Shoes",
    category: "Footwear",
    description: "Lightweight running shoes with cushioned sole",
    variants: [
      { sku: "RS-RD-042", color: "Red", price: 129.99, stock: 25 },
      { sku: "RS-BL-042", color: "Blue", price: 129.99, stock: 30 },
      { sku: "RS-GR-042", color: "Green", price: 134.99, stock: 3 },
    ],
    reviews: [
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d3"),
        rating: 4,
        comment: "Great for daily runs",
      },
    ],
  },
  {
    name: "Mechanical Keyboard",
    category: "Electronics",
    description: "RGB mechanical keyboard with Cherry MX switches",
    variants: [
      { sku: "KB-BL-001", color: "Black", price: 149.99, stock: 20 },
      { sku: "KB-WH-001", color: "White", price: 159.99, stock: 2 },
    ],
    reviews: [
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d1"),
        rating: 5,
        comment: "Perfect tactile feedback",
      },
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d4"),
        rating: 5,
        comment: "Best keyboard I have owned",
      },
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d5"),
        rating: 4,
        comment: "Solid build quality",
      },
    ],
  },
  {
    name: "Cotton T-Shirt",
    category: "Clothing",
    description: "Premium organic cotton t-shirt",
    variants: [
      { sku: "TS-BL-SM", color: "Black", price: 29.99, stock: 50 },
      { sku: "TS-WH-SM", color: "White", price: 29.99, stock: 45 },
      { sku: "TS-NV-SM", color: "Navy", price: 34.99, stock: 4 },
    ],
    reviews: [
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d2"),
        rating: 3,
        comment: "Good material but runs small",
      },
    ],
  },
  {
    name: "Wireless Mouse",
    category: "Electronics",
    description: "Ergonomic wireless mouse with precision tracking",
    variants: [
      { sku: "MS-BL-001", color: "Black", price: 59.99, stock: 40 },
      { sku: "MS-SL-001", color: "Silver", price: 64.99, stock: 1 },
    ],
    reviews: [
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d3"),
        rating: 4,
        comment: "Smooth and responsive",
      },
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d5"),
        rating: 5,
        comment: "Perfect for productivity",
      },
    ],
  },
  {
    name: "Yoga Mat",
    category: "Fitness",
    description: "Non-slip yoga mat with alignment lines",
    variants: [
      { sku: "YM-PR-001", color: "Purple", price: 39.99, stock: 35 },
      { sku: "YM-BL-001", color: "Blue", price: 39.99, stock: 0 },
    ],
    reviews: [
      {
        userId: new mongoose.Types.ObjectId("65f4a8b7c1e6a8c1f4b8c7d4"),
        rating: 5,
        comment: "Excellent grip and thickness",
      },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    console.log("Cleared existing products");

    for (const data of sampleProducts) {
      const product = new Product(data);
      product.recalcAvgRating();
      await product.save();
    }

    console.log(`Seeded ${sampleProducts.length} products`);

    // Demonstrate aggregation queries
    console.log("\n── Category Statistics ──");
    const stats = await Product.getCategoryStats();
    console.log(JSON.stringify(stats, null, 2));

    console.log("\n── Top Rated Products ──");
    const topRated = await Product.getTopRated(3);
    console.log(JSON.stringify(topRated, null, 2));

    console.log("\n── Low Stock Variants (≤ 5) ──");
    const lowStock = await Product.getLowStockVariants(5);
    console.log(JSON.stringify(lowStock, null, 2));

    console.log("\n── Price Distribution ──");
    const priceDist = await Product.getPriceDistribution();
    console.log(JSON.stringify(priceDist, null, 2));

    // Show one product matching expected output format
    console.log("\n── Sample Product (Expected Output) ──");
    const sample = await Product.findOne({ name: "Premium Headphones" }).lean();
    console.log(JSON.stringify(sample, null, 2));

    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
