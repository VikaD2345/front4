const authForm = document.querySelector("#authForm");
const productForm = document.querySelector("#productForm");
const productsEl = document.querySelector("#products");
const usersEl = document.querySelector("#users");
const statusEl = document.querySelector("#status");
const productsMeta = document.querySelector("#productsMeta");
const sessionLabel = document.querySelector("#sessionLabel");
const registerBtn = document.querySelector("#registerBtn");
const logoutBtn = document.querySelector("#logoutBtn");
const loadProductsBtn = document.querySelector("#loadProductsBtn");
const loadUsersBtn = document.querySelector("#loadUsersBtn");

let accessToken = localStorage.getItem("accessToken") || "";
let refreshToken = localStorage.getItem("refreshToken") || "";
let username = localStorage.getItem("username") || "";

function setStatus(message) {
  statusEl.textContent = message;
}

function syncSession() {
  sessionLabel.textContent = accessToken ? `Вход: ${username}` : "Гость";
}

async function request(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function register() {
  const payload = {
    username: document.querySelector("#username").value.trim(),
    password: document.querySelector("#password").value,
    role: document.querySelector("#role").value,
  };

  await request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setStatus("Аккаунт создан, теперь можно войти");
}

async function login(event) {
  event.preventDefault();
  const payload = {
    username: document.querySelector("#username").value.trim(),
    password: document.querySelector("#password").value,
  };

  const data = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  accessToken = data.accessToken;
  refreshToken = data.refreshToken;
  username = payload.username;
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
  localStorage.setItem("username", username);
  syncSession();
  setStatus("Вход выполнен");
  await loadProducts();
}

function logout() {
  accessToken = "";
  refreshToken = "";
  username = "";
  localStorage.clear();
  syncSession();
  productsEl.innerHTML = "";
  usersEl.innerHTML = "";
  productsMeta.textContent = "";
  setStatus("Вы вышли");
}

async function loadProducts() {
  productsEl.innerHTML = "<p>Загрузка каталога...</p>";
  const result = await request("/api/products");
  productsMeta.textContent = `Источник данных: ${result.source}`;
  productsEl.innerHTML = result.data
    .map(
      (product) => `
        <article class="card">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <p class="price">${product.price.toLocaleString("ru-RU")} ₽</p>
        </article>
      `
    )
    .join("");
}

async function loadUsers() {
  usersEl.innerHTML = "<p>Загрузка пользователей...</p>";
  const result = await request("/api/users");
  usersEl.innerHTML = result.data
    .map(
      (user) => `
        <article class="card">
          <h3>${user.username}</h3>
          <p>Роль: ${user.role}</p>
          <p>Статус: ${user.blocked ? "заблокирован" : "активен"}</p>
        </article>
      `
    )
    .join("");
}

async function addProduct(event) {
  event.preventDefault();
  const payload = {
    name: document.querySelector("#productName").value.trim(),
    price: Number(document.querySelector("#productPrice").value),
    description: document.querySelector("#productDescription").value.trim(),
  };

  await request("/api/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  productForm.reset();
  setStatus("Ноутбук добавлен, кэш каталога очищен");
  await loadProducts();
}

registerBtn.addEventListener("click", () => register().catch((error) => setStatus(error.message)));
authForm.addEventListener("submit", (event) => login(event).catch((error) => setStatus(error.message)));
logoutBtn.addEventListener("click", logout);
loadProductsBtn.addEventListener("click", () => loadProducts().catch((error) => setStatus(error.message)));
loadUsersBtn.addEventListener("click", () => loadUsers().catch((error) => setStatus(error.message)));
productForm.addEventListener("submit", (event) => addProduct(event).catch((error) => setStatus(error.message)));

syncSession();
if (accessToken) loadProducts().catch((error) => setStatus(error.message));
