

async function adminGuard() {
  const user = await getUser();
  if (!user || user.role !== "admin") {
    location.href = "/admin/login.html";
    return null;
  }
  return user;
}

function renderAdminHeader(activePage) {
  const el = document.getElementById("adminHeader");
  el.innerHTML = `
    <div class="nav-inner">
      <a href="/admin/dashboard.html" class="logo">🍽️ Delizia Hub <small class="admin-badge">Admin</small></a>
      <div class="nav-links">
        <a href="/admin/dashboard.html" class="${activePage === "foods" ? "active" : ""}">Foods</a>
        <a href="/admin/orders.html" class="${activePage === "orders" ? "active" : ""}">Orders</a>
        <button class="nav-btn" id="adminLogout">Logout</button>
      </div>
    </div>`;

  document.getElementById("adminLogout").addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/admin/login.html";
  });
}