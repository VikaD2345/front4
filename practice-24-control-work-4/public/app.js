const catalogGrid = document.querySelector("#catalogGrid");
const statusGrid = document.querySelector("#statusGrid");
const onlineCount = document.querySelector("#onlineCount");
const cartTotal = document.querySelector("#cartTotal");
const clearCartBtn = document.querySelector("#clearCartBtn");
const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const checkoutTotal = document.querySelector("#checkoutTotal");
const checkoutForm = document.querySelector("#checkoutForm");
const checkoutStatus = document.querySelector("#checkoutStatus");
const orderResult = document.querySelector("#orderResult");
const refreshStatusBtn = document.querySelector("#refreshStatusBtn");
const clientsGrid = document.querySelector("#clientsGrid");
const clientForm = document.querySelector("#clientForm");
const clientStatus = document.querySelector("#clientStatus");
const clientListTitle = document.querySelector("#clientListTitle");
const refreshClientsBtn = document.querySelector("#refreshClientsBtn");
const pgModeBtn = document.querySelector("#pgModeBtn");
const mongoModeBtn = document.querySelector("#mongoModeBtn");
const authForm = document.querySelector("#authForm");
const authStatus = document.querySelector("#authStatus");
const registerBtn = document.querySelector("#registerBtn");
const loadRedisCatalogBtn = document.querySelector("#loadRedisCatalogBtn");
const redisProductsGrid = document.querySelector("#redisProductsGrid");
const cacheSource = document.querySelector("#cacheSource");
const probeNginxBtn = document.querySelector("#probeNginxBtn");
const probeComposeBtn = document.querySelector("#probeComposeBtn");
const balancerGrid = document.querySelector("#balancerGrid");

let cart = JSON.parse(localStorage.getItem("practice24Cart") || "[]");
let notebooks = [];
let clientMode = "practice19";
let accessToken = localStorage.getItem("practice24AccessToken") || "";

function formatPrice(value) {
  return `${value.toLocaleString("ru-RU")} руб.`;
}

function saveCart() {
  localStorage.setItem("practice24Cart", JSON.stringify(cart));
}

function updateCartTotal() {
  const total = cart.reduce((sum, id) => {
    const item = notebooks.find((notebook) => notebook.id === id);
    return sum + (item ? item.price : 0);
  }, 0);
  cartTotal.textContent = formatPrice(total);
  if (checkoutTotal) checkoutTotal.textContent = formatPrice(total);
  renderCart();
}

function renderCart() {
  if (!cartItems || !cartCount) return;

  const grouped = cart.reduce((acc, id) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});
  const rows = Object.entries(grouped)
    .map(([id, quantity]) => {
      const item = notebooks.find((notebook) => notebook.id === Number(id));
      if (!item) return "";

      return `
        <article class="cart-row">
          <div>
            <strong>${item.name}</strong>
            <span>${quantity} шт. x ${formatPrice(item.price)}</span>
          </div>
          <div class="cart-actions">
            <strong>${formatPrice(item.price * quantity)}</strong>
            <button type="button" data-remove="${item.id}">Убрать</button>
          </div>
        </article>
      `;
    })
    .join("");

  cartCount.textContent = `${cart.length} ${cart.length === 1 ? "товар" : "товаров"}`;
  cartItems.innerHTML = rows || "<p>Корзина пока пустая. Добавьте ноутбук из каталога.</p>";
}

function getCartSummary() {
  const grouped = cart.reduce((acc, id) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([id, quantity]) => {
      const item = notebooks.find((notebook) => notebook.id === Number(id));
      return item ? { ...item, quantity, lineTotal: item.price * quantity } : null;
    })
    .filter(Boolean);
}

function cartSum() {
  return getCartSummary().reduce((sum, item) => sum + item.lineTotal, 0);
}

function renderCatalog() {
  catalogGrid.innerHTML = notebooks
    .map(
      (notebook) => `
        <article class="product-card">
          <div>
            <h3>${notebook.name}</h3>
            <p>${notebook.cpu} / ${notebook.ram} / ${notebook.storage}</p>
          </div>
          <strong>${formatPrice(notebook.price)}</strong>
          <button type="button" data-add="${notebook.id}">В корзину</button>
        </article>
      `
    )
    .join("");
  updateCartTotal();
}

function renderStatuses(items) {
  const online = items.filter((item) => item.ok).length;
  onlineCount.textContent = `${online}/${items.length} модулей работают`;

  statusGrid.innerHTML = items
    .map((item) => {
      const labels = {
        practice19: "Основная база клиентов",
        practice20: "Гибкая база клиентов",
        practice21: "Быстрый каталог и роли",
        practice22: "Балансировка каталога",
        practice23: "Контейнерный запуск",
      };
      const details = item.ok
        ? item.data.serverId || item.data.cache || item.data.database || "работает"
        : "недоступно";
      return `
        <article class="status-card ${item.ok ? "online" : "offline"}">
          <span>${item.ok ? "Работает" : "Недоступно"}</span>
          <h3>${labels[item.id]}</h3>
          <p>${details}</p>
        </article>
      `;
    })
    .join("");
}

async function loadStore() {
  const response = await fetch("/api/store");
  const data = await response.json();
  notebooks = data.notebooks;
  renderCatalog();
}

async function loadStatus() {
  statusGrid.innerHTML = "<p>Проверяем модули магазина...</p>";
  const response = await fetch("/api/status");
  const data = await response.json();
  renderStatuses(data);
}

function servicePrefix(id) {
  return `/api/proxy/${id}`;
}

function setClientMode(nextMode) {
  clientMode = nextMode;
  pgModeBtn.classList.toggle("active", clientMode === "practice19");
  mongoModeBtn.classList.toggle("active", clientMode === "practice20");
  clientListTitle.textContent = clientMode === "practice19" ? "Клиенты основной базы" : "Клиенты гибкой базы";
  loadClients();
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || data.errors?.join(", ") || "Ошибка запроса");
  return data;
}

async function loadClients() {
  clientsGrid.innerHTML = "<p>Загрузка клиентов...</p>";
  try {
    const users = await requestJson(`${servicePrefix(clientMode)}/api/users`);
    clientsGrid.innerHTML = users.length
      ? users
          .map(
            (user) => `
              <article class="mini-card">
                <strong>${user.first_name} ${user.last_name}</strong>
                <span>${user.age} лет</span>
              </article>
            `
          )
          .join("")
      : "<p>Клиентов пока нет.</p>";
  } catch (error) {
    clientsGrid.innerHTML = `<p>${error.message}</p>`;
  }
}

async function addClient(event) {
  event.preventDefault();
  const payload = {
    first_name: document.querySelector("#clientFirstName").value.trim(),
    last_name: document.querySelector("#clientLastName").value.trim(),
    age: Number(document.querySelector("#clientAge").value),
  };

  try {
    await requestJson(`${servicePrefix(clientMode)}/api/users`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    clientForm.reset();
    clientStatus.textContent = "Клиент добавлен.";
    await loadClients();
  } catch (error) {
    clientStatus.textContent = error.message;
  }
}

async function registerUser() {
  const payload = {
    username: document.querySelector("#authLogin").value.trim(),
    password: document.querySelector("#authPassword").value,
    role: document.querySelector("#authRole").value,
  };
  await requestJson(`${servicePrefix("practice21")}/api/auth/register`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  authStatus.textContent = "Аккаунт создан.";
}

async function loginUser(event) {
  event.preventDefault();
  const payload = {
    username: document.querySelector("#authLogin").value.trim(),
    password: document.querySelector("#authPassword").value,
  };
  const data = await requestJson(`${servicePrefix("practice21")}/api/auth/login`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  accessToken = data.accessToken;
  localStorage.setItem("practice24AccessToken", accessToken);
  authStatus.textContent = "Вход выполнен.";
  await loadRedisCatalog();
}

async function loadRedisCatalog() {
  redisProductsGrid.innerHTML = "<p>Загрузка каталога...</p>";
  try {
    const result = await requestJson(`${servicePrefix("practice21")}/api/products`);
    cacheSource.textContent = result.source === "cache" ? "из быстрого кэша" : "обновлено с сервера";
    redisProductsGrid.innerHTML = result.data
      .map(
        (product) => `
          <article class="mini-card">
            <strong>${product.name}</strong>
            <span>${formatPrice(product.price)}</span>
          </article>
        `
      )
      .join("");
  } catch (error) {
    redisProductsGrid.innerHTML = `<p>${error.message}. Сначала зарегистрируйтесь и войдите.</p>`;
  }
}

async function probeBalancer(serviceId) {
  const title = serviceId === "practice22" ? "Основной балансировщик" : "Контейнерная витрина";
  try {
    const data = await requestJson(`${servicePrefix(serviceId)}/api/backend`);
    balancerGrid.insertAdjacentHTML(
      "afterbegin",
      `
        <article class="status-card online">
          <span>${title}</span>
          <h3>${data.serverId}</h3>
          <p>Ответил сервер каталога на порту ${data.port}</p>
        </article>
      `
    );
  } catch (error) {
    balancerGrid.insertAdjacentHTML(
      "afterbegin",
      `
        <article class="status-card offline">
          <span>${title}</span>
          <h3>Нет ответа</h3>
          <p>${error.message}</p>
        </article>
      `
    );
  }
}

catalogGrid.addEventListener("click", (event) => {
  const id = Number(event.target.dataset.add);
  if (!id) return;

  cart.push(id);
  saveCart();
  updateCartTotal();
});

cartItems.addEventListener("click", (event) => {
  const id = Number(event.target.dataset.remove);
  if (!id) return;

  const index = cart.indexOf(id);
  if (index !== -1) {
    cart.splice(index, 1);
    saveCart();
    updateCartTotal();
  }
});

clearCartBtn.addEventListener("click", () => {
  cart = [];
  saveCart();
  updateCartTotal();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const items = getCartSummary();
  if (!items.length) {
    checkoutStatus.textContent = "Корзина пустая. Добавьте хотя бы один ноутбук.";
    return;
  }

  const order = {
    number: `NB-${Date.now().toString().slice(-6)}`,
    name: document.querySelector("#orderName").value.trim(),
    phone: document.querySelector("#orderPhone").value.trim(),
    address: document.querySelector("#orderAddress").value.trim(),
    delivery: document.querySelector("#orderDelivery").value,
    payment: document.querySelector("#orderPayment").value,
    items,
    total: cartSum(),
  };

  checkoutStatus.textContent = "Заказ оформлен.";
  orderResult.innerHTML = `
    <p class="eyebrow">Заказ принят</p>
    <h3>${order.number}</h3>
    <p>${order.name}, ${order.phone}</p>
    <p>${order.delivery}: ${order.address}</p>
    <p>Оплата: ${order.payment}</p>
    <div class="order-lines">
      ${order.items
        .map(
          (item) => `
            <span>${item.name} x ${item.quantity}</span>
            <strong>${formatPrice(item.lineTotal)}</strong>
          `
        )
        .join("")}
    </div>
    <div class="order-total">
      <span>Итого</span>
      <strong>${formatPrice(order.total)}</strong>
    </div>
  `;

  cart = [];
  saveCart();
  updateCartTotal();
  checkoutForm.reset();
});

refreshStatusBtn.addEventListener("click", loadStatus);
refreshClientsBtn.addEventListener("click", loadClients);
pgModeBtn.addEventListener("click", () => setClientMode("practice19"));
mongoModeBtn.addEventListener("click", () => setClientMode("practice20"));
clientForm.addEventListener("submit", addClient);
registerBtn.addEventListener("click", () => registerUser().catch((error) => (authStatus.textContent = error.message)));
authForm.addEventListener("submit", (event) => loginUser(event).catch((error) => (authStatus.textContent = error.message)));
loadRedisCatalogBtn.addEventListener("click", loadRedisCatalog);
probeNginxBtn.addEventListener("click", () => probeBalancer("practice22"));
probeComposeBtn.addEventListener("click", () => probeBalancer("practice23"));

loadStore();
loadStatus();
loadClients();
