const crypto = require("node:crypto");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const db = new DatabaseSync(path.join(__dirname, "shop.db"));

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT NOT NULL,
      description TEXT NOT NULL,
      details TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Processing',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  const insert = db.prepare(`
    INSERT INTO products (name, category, price, image, description, details, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const update = db.prepare(`
    UPDATE products
    SET category = ?, price = ?, image = ?, description = ?, details = ?
    WHERE name = ?
  `);
  const findProduct = db.prepare("SELECT id FROM products WHERE name = ?");

  const products = [
    [
      "Aurora Smart Watch",
      "Wearables",
      10999,
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
      "A bright, lightweight smart watch built for daily wellness and quick notifications.",
      "AMOLED display, 7-day battery, heart-rate tracking, waterproof build, and fast magnetic charging.",
      24
    ],
    [
      "Nimbus Headphones",
      "Audio",
      7499,
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
      "Wireless headphones with deep bass, clean vocals, and soft all-day cushions.",
      "Bluetooth 5.3, active noise reduction, 35-hour battery, foldable frame, and built-in microphone.",
      18
    ],
    [
      "Vertex Laptop Stand",
      "Workspace",
      1999,
      "https://images.unsplash.com/photo-1616627561950-9f746e330187?auto=format&fit=crop&w=900&q=80",
      "A sturdy aluminum stand that lifts your laptop into a cleaner, more ergonomic setup.",
      "Adjustable height, anti-slip silicone pads, cable pass-through, and heat-friendly open design.",
      40
    ],
    [
      "Pulse Fitness Band",
      "Wearables",
      3299,
      "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&w=900&q=80",
      "Slim activity band for steps, sleep, workouts, and simple health snapshots.",
      "Sleep scoring, workout modes, vibration alerts, color screen, and up to 10 days of battery life.",
      35
    ],
    [
      "Nova Desk Lamp",
      "Home Decor",
      1599,
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
      "A minimal LED desk lamp with warm-to-cool color control for focused work.",
      "Touch dimming, three light temperatures, flexible neck, USB power, and low-heat LED panel.",
      21
    ],
    [
      "Orbit Backpack",
      "Travel",
      2499,
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
      "A sleek everyday backpack with laptop protection and smart pocket organization.",
      "Water-resistant shell, 16-inch laptop sleeve, hidden back pocket, luggage strap, and padded straps.",
      16
    ],
    [
      "Aesthetic Oversized Hoodie",
      "Fashion",
      1299,
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
      "Soft oversized hoodie with a clean streetwear fit for everyday styling.",
      "Heavy cotton blend, drop shoulder fit, ribbed cuffs, kangaroo pocket, and premium stitching.",
      32
    ],
    [
      "Minimal Ceramic Mug",
      "Home Decor",
      499,
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80",
      "A simple ceramic mug that looks good on a desk, shelf, or breakfast table.",
      "Matte finish, comfortable handle, microwave safe, dishwasher safe, and 350 ml capacity.",
      55
    ],
    [
      "Glow Skincare Kit",
      "Beauty",
      1899,
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=80",
      "A gentle skincare starter kit for a fresh, polished daily routine.",
      "Includes cleanser, serum, moisturizer, travel pouch, and skin-friendly fragrance-free formula.",
      28
    ],
    [
      "Pastel Journal Set",
      "Stationery",
      699,
      "https://images.unsplash.com/photo-1517971071642-34a2d3ecc9cd?auto=format&fit=crop&w=900&q=80",
      "A clean notebook and pen set for planning, journaling, and study sessions.",
      "Hardcover journal, smooth 100 gsm pages, elastic closure, two bookmarks, and gel pen.",
      64
    ],
    [
      "Statement Sunglasses",
      "Accessories",
      899,
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
      "Bold sunglasses with a polished frame and everyday UV protection.",
      "UV400 lenses, lightweight frame, soft carry pouch, scratch-resistant coating, and comfort nose pads.",
      43
    ],
    [
      "Scented Candle Trio",
      "Home Decor",
      1199,
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80",
      "Three warm scented candles for a cozy, premium room vibe.",
      "Soy wax blend, cotton wicks, amber jars, and vanilla, sandalwood, and citrus notes.",
      37
    ]
  ];

  products.forEach((product) => {
    const [name, category, price, image, description, details, stock] = product;
    if (findProduct.get(name)) {
      update.run(category, price, image, description, details, name);
    } else {
      insert.run(name, category, price, image, description, details, stock);
    }
  });
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = hashPassword(password, salt).split(":")[1];
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(attempt, "hex"));
}

function parseCookies(req) {
  return Object.fromEntries(
    (req.headers.cookie || "")
      .split(";")
      .filter(Boolean)
      .map((cookie) => {
        const index = cookie.indexOf("=");
        return [cookie.slice(0, index).trim(), decodeURIComponent(cookie.slice(index + 1))];
      })
  );
}

function currentUser(req) {
  const token = parseCookies(req).session;
  if (!token) return null;
  return db
    .prepare(`
      SELECT users.id, users.name, users.email
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token = ?
    `)
    .get(token);
}

function requireUser(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: "Please log in first." });
  req.user = user;
  next();
}

function publicProduct(product) {
  return {
    ...product,
    price: Number(product.price)
  };
}

app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products ORDER BY id").all().map(publicProduct);
  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json(publicProduct(product));
});

app.get("/api/me", (req, res) => {
  res.json({ user: currentUser(req) });
});

app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: "Name, email, and a 6+ character password are required." });
  }

  try {
    const result = db
      .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
      .run(name.trim(), email.trim().toLowerCase(), hashPassword(password));
    const token = crypto.randomBytes(32).toString("hex");
    db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, result.lastInsertRowid);
    res.cookie("session", token, { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 * 7 });
    res.status(201).json({ user: { id: result.lastInsertRowid, name, email: email.toLowerCase() } });
  } catch (error) {
    res.status(409).json({ error: "An account with this email already exists." });
  }
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(String(email || "").trim().toLowerCase());

  if (!user || !verifyPassword(password || "", user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, user.id);
  res.cookie("session", token, { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 * 7 });
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

app.post("/api/logout", (req, res) => {
  const token = parseCookies(req).session;
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  res.clearCookie("session");
  res.json({ ok: true });
});

app.post("/api/orders", requireUser, (req, res) => {
  const { items, customerName, address, phone } = req.body;
  if (!Array.isArray(items) || items.length === 0 || !customerName || !address || !phone) {
    return res.status(400).json({ error: "Cart items, name, address, and phone are required." });
  }

  const normalized = items.map((item) => ({
    productId: Number(item.productId),
    quantity: Math.max(1, Number(item.quantity) || 1)
  }));

  const productLookup = db.prepare("SELECT id, name, price, stock FROM products WHERE id = ?");
  const orderItems = [];
  let total = 0;

  for (const item of normalized) {
    const product = productLookup.get(item.productId);
    if (!product) return res.status(400).json({ error: "One or more products are unavailable." });
    if (item.quantity > product.stock) {
      return res.status(400).json({ error: `${product.name} only has ${product.stock} left in stock.` });
    }
    total += Number(product.price) * item.quantity;
    orderItems.push({ ...product, quantity: item.quantity });
  }

  db.exec("BEGIN");
  try {
    const order = db
      .prepare("INSERT INTO orders (user_id, customer_name, address, phone, total) VALUES (?, ?, ?, ?, ?)")
      .run(req.user.id, customerName.trim(), address.trim(), phone.trim(), total);

    const addItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, price, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
    const reduceStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

    orderItems.forEach((item) => {
      addItem.run(order.lastInsertRowid, item.id, item.name, item.price, item.quantity);
      reduceStock.run(item.quantity, item.id);
    });

    db.exec("COMMIT");
    res.status(201).json({ orderId: order.lastInsertRowid, total });
  } catch (error) {
    db.exec("ROLLBACK");
    res.status(500).json({ error: "Could not place the order. Please try again." });
  }
});

app.get("/api/orders", requireUser, (req, res) => {
  const orders = db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.user.id);
  const items = db.prepare("SELECT product_name, price, quantity FROM order_items WHERE order_id = ?");
  res.json(
    orders.map((order) => ({
      ...order,
      total: Number(order.total),
      items: items.all(order.id).map((item) => ({ ...item, price: Number(item.price) }))
    }))
  );
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

initDb();
app.listen(PORT, () => {
  console.log(`Aesthetic Ka 14 e-commerce app running at http://localhost:${PORT}`);
});
