const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// ── GET /api/products — list all products ───────────────────────────
router.get("/", async (req, res) => {
  try {
    const { category, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter["variants.price"] = {};
      if (minPrice) filter["variants.price"].$gte = Number(minPrice);
      if (maxPrice) filter["variants.price"].$lte = Number(maxPrice);
    }

    let query = Product.find(filter);
    if (sort === "price") query = query.sort({ "variants.price": 1 });
    if (sort === "rating") query = query.sort({ avgRating: -1 });
    if (sort === "name") query = query.sort({ name: 1 });

    const products = await query;
    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/products/:id — single product ──────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ success: false, error: "Product not found" });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/products — create product ─────────────────────────────
router.post("/", async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT /api/products/:id — update product ──────────────────────────
router.put("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product)
      return res.status(404).json({ success: false, error: "Product not found" });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/products/:id — delete product ───────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product)
      return res.status(404).json({ success: false, error: "Product not found" });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/products/:id/reviews — add a review ──────────────────
router.post("/:id/reviews", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ success: false, error: "Product not found" });

    product.reviews.push(req.body);
    product.recalcAvgRating();
    await product.save();
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PATCH /api/products/stock/purchase — purchase (decrement) ───────
router.patch("/stock/purchase", async (req, res) => {
  try {
    const { sku, quantity } = req.body;
    const product = await Product.purchaseVariant(sku, quantity || 1);
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PATCH /api/products/stock/restock — restock (increment) ────────
router.patch("/stock/restock", async (req, res) => {
  try {
    const { sku, quantity } = req.body;
    if (!sku || !quantity)
      return res
        .status(400)
        .json({ success: false, error: "sku and quantity required" });
    const product = await Product.restockVariant(sku, quantity);
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── GET /api/products/analytics/category-stats ──────────────────────
router.get("/analytics/category-stats", async (_req, res) => {
  try {
    const stats = await Product.getCategoryStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/products/analytics/top-rated ───────────────────────────
router.get("/analytics/top-rated", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const data = await Product.getTopRated(limit);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/products/analytics/low-stock ───────────────────────────
router.get("/analytics/low-stock", async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 5;
    const data = await Product.getLowStockVariants(threshold);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/products/analytics/price-distribution ──────────────────
router.get("/analytics/price-distribution", async (_req, res) => {
  try {
    const data = await Product.getPriceDistribution();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
