


function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function formatPrice(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

function showToast(message) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2000);
}


const CART_KEY = "deliziaCart";
const MAX_QTY = 20;

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + (item.quantity || 0), 0);
}

function updateCartBadge() {
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = getCartCount();
  });
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) {
    if (item.quantity >= MAX_QTY) return showToast("Maximum " + MAX_QTY + " per item");
    item.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }
  saveCart(cart);
  showToast("Added to cart 🛒");
}

async function getUser() {
  try {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    return data.user;
  } catch {
    return null;
  }
}

// ---------- Navbar ----------
async function renderNavbar() {
  const nav = document.getElementById("navbar");
  if (!nav) return;

  const user = await getUser();
  const page = location.pathname;
    // Login nahi hai to login page par bhejo (login, signup aur admin pages ko chhodkar)
  const openPages = ["/login.html", "/signup.html","/forgot-password.html","/reset-password.html"];
  if (!user && !openPages.includes(page) && !page.startsWith("/admin")) {
    location.href = "/login.html?next=" + encodeURIComponent(page + location.search);
    return;
  }
  const active = (p) => (page === p ? "active" : "");

    const authLinks = user
    ? `<a href="/orders.html" class="${active("/orders.html")}">My Orders</a>
       <span>Hi, ${escapeHTML(user.name.split(" ")[0])}</span>
       <button class="nav-btn" id="logoutBtn">Logout</button>`
     : `<a href="/login.html">Login</a><a href="/signup.html">Sign up</a>`;

  nav.innerHTML = `
    <div class="nav-inner">
      <a href="/" class="logo">🍽️ Delizia Hub</a>
      <div class="nav-links">
        <a href="/" class="${active("/") || active("/index.html")}">Home</a>
        <a href="/menu.html" class="${active("/menu.html")}">Menu</a>
        <a href="/cart.html">Cart <span class="cart-count">${getCartCount()}</span></a>
        ${authLinks}
      </div>
    </div>`;

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await fetch("/api/auth/logout", { method: "POST" });
      location.reload();
    });
  }
}

// ---------- Food card ----------
function foodCardHTML(f) {
  return `
    <div class="card">
      <img src="${escapeHTML(f.image)}" alt="${escapeHTML(f.name)}" loading="lazy">
      <div class="card-body">
        <span class="tag ${f.isVeg ? "veg" : "nonveg"}">${f.isVeg ? "Veg" : "Non-Veg"}</span>
        <h3>${escapeHTML(f.name)}</h3>
        <p class="desc">${escapeHTML(f.description || "")}</p>
        <div class="card-footer">
          <span class="price">${formatPrice(f.price)}</span>
          <button class="btn" data-add="${escapeHTML(f._id)}">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

// "Add to Cart" button
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (btn) addToCart(btn.dataset.add);
});

// ---------- Category ka emoji ----------
const categoryEmoji = {
  "Starters": "🍢", "Main Course": "🍛", "Biryani": "🍚", "Pizza": "🍕",
  "Burgers": "🍔", "Desserts": "🍰", "Drinks": "🥤", "South Indian": "🥞"
};

renderNavbar();