import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read JSON file or return null
function readJsonFile(filename: string) {
  const filePath = path.join(DATA_DIR, filename);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch (e) {
      console.error(`Error reading ${filename}:`, e);
    }
  }
  return null;
}

// Helper to write JSON file
function writeJsonFile(filename: string, data: any) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));

  // API routes
  app.get("/api/data", (req, res) => {
    const products = readJsonFile("products.json");
    const cms = readJsonFile("cms.json");
    const coupons = readJsonFile("coupons.json");
    const orders = readJsonFile("orders.json");
    const customers = readJsonFile("customers.json");

    const initialized = !!(products || cms || coupons || orders || customers);

    res.json({
      products,
      cms,
      coupons,
      orders,
      customers,
      initialized
    });
  });

  app.post("/api/save", (req, res) => {
    const { key, data } = req.body;
    if (!key) {
      return res.status(400).json({ error: "Missing key" });
    }

    const allowedKeys = ["products", "cms", "coupons", "orders", "customers"];
    if (!allowedKeys.includes(key)) {
      return res.status(400).json({ error: "Invalid key" });
    }

    writeJsonFile(`${key}.json`, data);
    res.json({ success: true });
  });

  app.post("/api/initialize", (req, res) => {
    const { products, cms, coupons, orders, customers } = req.body;

    if (products) writeJsonFile("products.json", products);
    if (cms) writeJsonFile("cms.json", cms);
    if (coupons) writeJsonFile("coupons.json", coupons);
    if (orders) writeJsonFile("orders.json", orders);
    if (customers) writeJsonFile("customers.json", customers);

    res.json({ success: true });
  });

  // Vite middleware for development
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
