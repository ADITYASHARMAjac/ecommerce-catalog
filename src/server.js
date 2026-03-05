const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const productRoutes = require("./routes/products");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    message: "E-commerce Catalog API",
    version: "1.0.0",
    endpoints: {
      products: "/api/products",
      analytics: {
        categoryStats: "/api/products/analytics/category-stats",
        topRated: "/api/products/analytics/top-rated",
        lowStock: "/api/products/analytics/low-stock",
        priceDistribution: "/api/products/analytics/price-distribution",
      },
      stock: {
        purchase: "PATCH /api/products/stock/purchase",
        restock: "PATCH /api/products/stock/restock",
      },
    },
  });
});

app.use("/api/products", productRoutes);

// ── Start server ────────────────────────────────────────────────────
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

module.exports = app;
