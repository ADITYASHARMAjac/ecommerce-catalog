const mongoose = require("mongoose");

// ── Nested Schema: Variant ──────────────────────────────────────────
const variantSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    color: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: true }
);

// ── Nested Schema: Review ───────────────────────────────────────────
const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// ── Main Schema: Product ────────────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true, // Index for text-based search
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true, // Index for category filtering
    },
    description: { type: String, trim: true, maxlength: 2000 },
    variants: {
      type: [variantSchema],
      validate: [
        (arr) => arr.length > 0,
        "Product must have at least one variant",
      ],
    },
    reviews: [reviewSchema],
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Compound Index for better query performance ─────────────────────
productSchema.index({ category: 1, "variants.price": 1 });
productSchema.index({ "variants.sku": 1 });
productSchema.index({ avgRating: -1 });

// ── Virtual: total stock across all variants ────────────────────────
productSchema.virtual("totalStock").get(function () {
  return this.variants.reduce((sum, v) => sum + v.stock, 0);
});

// ── Instance Method: recalculate average rating ─────────────────────
productSchema.methods.recalcAvgRating = function () {
  if (this.reviews.length === 0) {
    this.avgRating = 0;
  } else {
    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.avgRating = Math.round((total / this.reviews.length) * 10) / 10;
  }
  return this.avgRating;
};

// ── Static Method: update stock for a specific variant by SKU ───────
productSchema.statics.updateStock = async function (sku, quantityChange) {
  const product = await this.findOne({ "variants.sku": sku });
  if (!product) throw new Error(`No product found with SKU: ${sku}`);

  const variant = product.variants.find((v) => v.sku === sku);
  const newStock = variant.stock + quantityChange;
  if (newStock < 0) throw new Error("Insufficient stock");

  variant.stock = newStock;
  await product.save();
  return product;
};

// ── Static Method: decrement stock (purchase) ───────────────────────
productSchema.statics.purchaseVariant = async function (sku, quantity = 1) {
  // Atomic update to prevent race conditions
  const result = await this.findOneAndUpdate(
    { "variants.sku": sku, "variants.stock": { $gte: quantity } },
    { $inc: { "variants.$.stock": -quantity } },
    { new: true }
  );
  if (!result) throw new Error("Insufficient stock or variant not found");
  return result;
};

// ── Static Method: restock a variant ────────────────────────────────
productSchema.statics.restockVariant = async function (sku, quantity) {
  const result = await this.findOneAndUpdate(
    { "variants.sku": sku },
    { $inc: { "variants.$.stock": quantity } },
    { new: true }
  );
  if (!result) throw new Error(`Variant not found: ${sku}`);
  return result;
};

// ── Aggregation: category statistics ────────────────────────────────
productSchema.statics.getCategoryStats = function () {
  return this.aggregate([
    { $unwind: "$variants" },
    {
      $group: {
        _id: "$category",
        productCount: { $addToSet: "$_id" },
        avgPrice: { $avg: "$variants.price" },
        totalStock: { $sum: "$variants.stock" },
        minPrice: { $min: "$variants.price" },
        maxPrice: { $max: "$variants.price" },
      },
    },
    {
      $project: {
        _id: 0,
        category: "$_id",
        productCount: { $size: "$productCount" },
        avgPrice: { $round: ["$avgPrice", 2] },
        totalStock: 1,
        minPrice: 1,
        maxPrice: 1,
      },
    },
    { $sort: { productCount: -1 } },
  ]);
};

// ── Aggregation: top-rated products ─────────────────────────────────
productSchema.statics.getTopRated = function (limit = 5) {
  return this.aggregate([
    { $match: { "reviews.0": { $exists: true } } },
    {
      $project: {
        name: 1,
        category: 1,
        avgRating: 1,
        reviewCount: { $size: "$reviews" },
      },
    },
    { $sort: { avgRating: -1, reviewCount: -1 } },
    { $limit: limit },
  ]);
};

// ── Aggregation: low-stock variants ─────────────────────────────────
productSchema.statics.getLowStockVariants = function (threshold = 5) {
  return this.aggregate([
    { $unwind: "$variants" },
    { $match: { "variants.stock": { $lte: threshold } } },
    {
      $project: {
        _id: 0,
        productName: "$name",
        sku: "$variants.sku",
        color: "$variants.color",
        stock: "$variants.stock",
        price: "$variants.price",
      },
    },
    { $sort: { stock: 1 } },
  ]);
};

// ── Aggregation: price range distribution ───────────────────────────
productSchema.statics.getPriceDistribution = function () {
  return this.aggregate([
    { $unwind: "$variants" },
    {
      $bucket: {
        groupBy: "$variants.price",
        boundaries: [0, 50, 100, 200, 500, 1000, Infinity],
        default: "1000+",
        output: {
          count: { $sum: 1 },
          products: { $addToSet: "$name" },
        },
      },
    },
  ]);
};

module.exports = mongoose.model("Product", productSchema);
