# E-commerce Catalog API

A RESTful API for an e-commerce product catalog built with **Node.js**, **Express**, and **MongoDB/Mongoose**. Features nested schemas, aggregation pipelines, indexed queries, and stock management.

## Features

- **Nested Schemas** — Products contain embedded `variants` (SKU, color, price, stock) and `reviews` (userId, rating, comment)
- **Aggregation Queries** — Category statistics, top-rated products, low-stock alerts, and price distribution
- **Index Optimization** — Compound and single-field indexes on `category`, `variants.price`, `variants.sku`, and `avgRating`
- **Stock Management** — Atomic purchase/restock operations to prevent race conditions

## API Endpoints

| Method  | Endpoint                                    | Description                |
| ------- | ------------------------------------------- | -------------------------- |
| GET     | `/api/products`                             | List all products          |
| GET     | `/api/products/:id`                         | Get single product         |
| POST    | `/api/products`                             | Create a product           |
| PUT     | `/api/products/:id`                         | Update a product           |
| DELETE  | `/api/products/:id`                         | Delete a product           |
| POST    | `/api/products/:id/reviews`                 | Add a review               |
| PATCH   | `/api/products/stock/purchase`              | Purchase (decrement stock) |
| PATCH   | `/api/products/stock/restock`               | Restock (increment stock)  |
| GET     | `/api/products/analytics/category-stats`    | Category statistics        |
| GET     | `/api/products/analytics/top-rated`         | Top rated products         |
| GET     | `/api/products/analytics/low-stock`         | Low stock alerts           |
| GET     | `/api/products/analytics/price-distribution`| Price distribution         |

## Setup

```bash
# Install dependencies
npm install

# Set your MongoDB connection string
# Create a .env file with:
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/ecommerce-catalog
PORT=3000

# Seed the database
npm run seed

# Start the server
npm start
```

## Expected Output (Sample Product)

```json
{
  "name": "Premium Headphones",
  "category": "Electronics",
  "variants": [
    { "sku": "HP-BL-001", "color": "Black", "price": 199.99, "stock": 15 },
    { "sku": "HP-WH-001", "color": "White", "price": 209.99, "stock": 8 }
  ],
  "reviews": [
    {
      "userId": "65f4a8b7c1e6a8c1f4b8c7d1",
      "rating": 5,
      "comment": "Excellent sound quality"
    }
  ],
  "avgRating": 5
}
```

## Deployment (Render)

This project is configured for deployment on [Render](https://render.com). A `render.yaml` blueprint is included. Set the `MONGODB_URI` environment variable in Render's dashboard.

## Tech Stack

- Node.js / Express 5
- Mongoose 9 (MongoDB ODM)
- MongoDB Atlas
