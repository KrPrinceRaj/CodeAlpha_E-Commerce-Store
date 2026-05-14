const app = document.querySelector("#app");
const cartButton = document.querySelector("#cart-button");
const closeCartButton = document.querySelector("#close-cart");
const cartDrawer = document.querySelector("#cart-drawer");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");
const authLink = document.querySelector("#auth-link");

let products = [];
let user = null;
let cart = JSON.parse(localStorage.getItem("aesthetic-ka-14-cart") || "[]");

const money = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

function saveCart() {
  localStorage.setItem("aesthetic-ka-14-cart", JSON.stringify(cart));
  renderCart();
}

function cartProduct(item) {
  return products.find((product) => product.id === item.productId);
}

function addToCart(productId) {
  const existing = cart.find((item) => item.productId === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ productId, quantity: 1 });
  saveCart();
  cartDrawer.classList.add("open");
}

function changeQty(productId, amount) {
  const item = cart.find((entry) => entry.productId === productId);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.productId !== productId);
  saveCart();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = cartProduct(item);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  cartCount.textContent = count;
  cartTotal.textContent = money(total);
  cartItems.innerHTML = cart.length
    ? cart
        .map((item) => {
          const product = cartProduct(item);
          if (!product) return "";
          return `
            <div class="cart-item">
              <div>
                <strong>${product.name}</strong>
                <span>${money(product.price)}</span>
              </div>
              <div class="qty">
                <button type="button" onclick="changeQty(${product.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button type="button" onclick="changeQty(${product.id}, 1)">+</button>
              </div>
            </div>
          `;
        })
        .join("")
    : `<p class="empty">Your cart is empty.</p>`;
}

function productCard(product) {
  return `
    <article class="product-card">
      <a href="#/product/${product.id}">
        <img src="${product.image}" alt="${product.name}" />
      </a>
      <div class="product-body">
        <span class="eyebrow">${product.category}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="price-row">
          <span>${money(product.price)}</span>
          <span>${product.stock} in stock</span>
        </div>
        <div class="actions">
          <a class="secondary" href="#/product/${product.id}">Details</a>
          <button class="primary" type="button" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
      </div>
    </article>
  `;
}

function renderHome() {
  app.innerHTML = `
    <section class="hero">
      <div>
        <span class="eyebrow">Aesthetic Ka 14</span>
        <h1>Premium lifestyle picks with an aesthetic store feel.</h1>
        <p>Browse fashion, decor, tech, beauty, and accessories, then add items to your cart and place real orders into the database.</p>
      </div>
      <div class="hero-visual" aria-label="Premium shop display"></div>
    </section>
    <section class="toolbar">
      <h2>Featured Products</h2>
      <input class="search" id="search" placeholder="Search products..." />
    </section>
    <section class="grid" id="product-grid">${products.map(productCard).join("")}</section>
  `;

  document.querySelector("#search").addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    document.querySelector("#product-grid").innerHTML = products
      .filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query))
      .map(productCard)
      .join("");
  });
}

function renderProduct(id) {
  const product = products.find((item) => item.id === Number(id));
  if (!product) {
    app.innerHTML = `<section class="page"><h1>Product not found</h1></section>`;
    return;
  }

  app.innerHTML = `
    <section class="detail">
      <img src="${product.image}" alt="${product.name}" />
      <div class="detail-copy">
        <span class="eyebrow">${product.category}</span>
        <h1>${product.name}</h1>
        <p>${product.description}</p>
        <p>${product.details}</p>
        <p class="stock">${product.stock} items available</p>
        <h2>${money(product.price)}</h2>
        <button class="primary" type="button" onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    </section>
  `;
}

function renderAuth() {
  app.innerHTML = `
    <section class="page">
      <h1>Account</h1>
      <div class="form-layout">
        <div class="panel">
          <h2>Create Account</h2>
          <form class="form" id="register-form">
            <input name="name" placeholder="Full name" required />
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" minlength="6" placeholder="Password" required />
            <button class="primary" type="submit">Register</button>
            <div class="message" id="register-message"></div>
          </form>
        </div>
        <div class="panel">
          <h2>Login</h2>
          <form class="form" id="login-form">
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password" required />
            <button class="primary" type="submit">Login</button>
            <div class="message" id="login-message"></div>
          </form>
        </div>
      </div>
    </section>
  `;

  document.querySelector("#register-form").addEventListener("submit", submitRegister);
  document.querySelector("#login-form").addEventListener("submit", submitLogin);
}

async function submitRegister(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    const data = await api("/api/register", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(form))
    });
    user = data.user;
    updateAuthLink();
    location.hash = "#/checkout";
  } catch (error) {
    document.querySelector("#register-message").textContent = error.message;
  }
}

async function submitLogin(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    const data = await api("/api/login", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(form))
    });
    user = data.user;
    updateAuthLink();
    location.hash = "#/checkout";
  } catch (error) {
    document.querySelector("#login-message").textContent = error.message;
  }
}

function renderCheckout() {
  const total = cart.reduce((sum, item) => {
    const product = cartProduct(item);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  app.innerHTML = `
    <section class="page">
      <h1>Checkout</h1>
      <div class="form-layout">
        <div class="panel">
          <h2>Order Summary</h2>
          ${
            cart.length
              ? cart
                  .map((item) => {
                    const product = cartProduct(item);
                    return product ? `<p>${product.name} x ${item.quantity} - ${money(product.price * item.quantity)}</p>` : "";
                  })
                  .join("")
              : `<p class="empty">Your cart is empty.</p>`
          }
          <h2>${money(total)}</h2>
        </div>
        <div class="panel">
          <h2>Delivery Details</h2>
          ${user ? `<p class="empty">Ordering as ${user.name}</p>` : `<p class="message">Please login or register before placing an order.</p>`}
          <form class="form" id="checkout-form">
            <input name="customerName" placeholder="Customer name" value="${user?.name || ""}" required />
            <textarea name="address" placeholder="Delivery address" rows="4" required></textarea>
            <input name="phone" placeholder="Phone number" required />
            <button class="primary" type="submit" ${!user || !cart.length ? "disabled" : ""}>Place Order</button>
            <div class="message" id="checkout-message"></div>
          </form>
        </div>
      </div>
    </section>
  `;

  document.querySelector("#checkout-form").addEventListener("submit", submitOrder);
}

async function submitOrder(event) {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.target));
  try {
    const data = await api("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        items: cart
      })
    });
    cart = [];
    saveCart();
    await loadProducts();
    app.innerHTML = `
      <section class="page">
        <div class="panel">
          <h1>Order placed</h1>
          <p>Your order #${data.orderId} is now processing. Total paid: ${money(data.total)}.</p>
          <a class="primary" href="#/orders">View Orders</a>
        </div>
      </section>
    `;
  } catch (error) {
    document.querySelector("#checkout-message").textContent = error.message;
  }
}

async function renderOrders() {
  if (!user) {
    app.innerHTML = `<section class="page"><h1>Orders</h1><p class="message">Please login to view orders.</p></section>`;
    return;
  }

  try {
    const orders = await api("/api/orders");
    app.innerHTML = `
      <section class="page">
        <h1>Your Orders</h1>
        <div class="panel">
          ${
            orders.length
              ? orders
                  .map(
                    (order) => `
                      <div class="order">
                        <strong>Order #${order.id} - ${order.status} - ${money(order.total)}</strong>
                        <span>${new Date(order.created_at).toLocaleString()}</span>
                        <span>${order.items.map((item) => `${item.product_name} x ${item.quantity}`).join(", ")}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p class="empty">No orders yet.</p>`
          }
        </div>
      </section>
    `;
  } catch (error) {
    app.innerHTML = `<section class="page"><h1>Orders</h1><p class="message">${error.message}</p></section>`;
  }
}

function updateAuthLink() {
  authLink.textContent = user ? `Hi, ${user.name.split(" ")[0]}` : "Login";
  authLink.href = user ? "#/account" : "#/auth";
}

function renderAccount() {
  app.innerHTML = `
    <section class="page">
      <div class="panel">
        <h1>${user ? user.name : "Account"}</h1>
        <p>${user ? user.email : "Please login to continue."}</p>
        ${
          user
            ? `<button class="secondary" id="logout" type="button">Logout</button>`
            : `<a class="primary" href="#/auth">Login</a>`
        }
      </div>
    </section>
  `;
  document.querySelector("#logout")?.addEventListener("click", async () => {
    await api("/api/logout", { method: "POST" });
    user = null;
    updateAuthLink();
    location.hash = "#/";
  });
}

function router() {
  const [, route, id] = location.hash.split("/");
  if (!route) return renderHome();
  if (route === "product") return renderProduct(id);
  if (route === "auth") return renderAuth();
  if (route === "checkout") return renderCheckout();
  if (route === "orders") return renderOrders();
  if (route === "account") return renderAccount();
  renderHome();
}

async function loadProducts() {
  products = await api("/api/products");
}

async function init() {
  products = await api("/api/products");
  const data = await api("/api/me");
  user = data.user;
  updateAuthLink();
  renderCart();
  router();
}

cartButton.addEventListener("click", () => cartDrawer.classList.add("open"));
closeCartButton.addEventListener("click", () => cartDrawer.classList.remove("open"));
cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) cartDrawer.classList.remove("open");
});
window.addEventListener("hashchange", router);

init().catch((error) => {
  app.innerHTML = `<section class="page"><h1>Store unavailable</h1><p class="message">${error.message}</p></section>`;
});
