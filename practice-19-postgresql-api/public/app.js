const form = document.querySelector("#userForm");
const usersEl = document.querySelector("#users");
const statusEl = document.querySelector("#status");
const refreshBtn = document.querySelector("#refreshBtn");

let editingId = null;

function setStatus(message) {
  statusEl.textContent = message;
}

async function request(url, options) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || data.errors?.join(", ") || "Request failed");
  return data;
}

async function loadUsers() {
  usersEl.innerHTML = "<p>Загрузка клиентов...</p>";
  const users = await request("/api/users");
  usersEl.innerHTML = users
    .map(
      (user) => `
        <article class="card">
          <h3>${user.first_name} ${user.last_name}</h3>
          <p>Возраст: ${user.age}</p>
          <p>ID: ${user.id}</p>
          <div class="card-actions">
            <button type="button" data-edit="${user.id}">Изменить</button>
            <button class="danger" type="button" data-delete="${user.id}">Удалить</button>
          </div>
        </article>
      `
    )
    .join("");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    first_name: document.querySelector("#firstName").value.trim(),
    last_name: document.querySelector("#lastName").value.trim(),
    age: Number(document.querySelector("#age").value),
  };

  try {
    if (editingId) {
      await request(`/api/users/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setStatus("Клиент обновлен");
    } else {
      await request("/api/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatus("Клиент добавлен");
    }
    editingId = null;
    form.reset();
    await loadUsers();
  } catch (error) {
    setStatus(error.message);
  }
});

usersEl.addEventListener("click", async (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;

  try {
    if (editId) {
      const user = await request(`/api/users/${editId}`);
      editingId = editId;
      document.querySelector("#firstName").value = user.first_name;
      document.querySelector("#lastName").value = user.last_name;
      document.querySelector("#age").value = user.age;
      setStatus("Редактирование клиента");
    }

    if (deleteId) {
      await request(`/api/users/${deleteId}`, { method: "DELETE" });
      setStatus("Клиент удален");
      await loadUsers();
    }
  } catch (error) {
    setStatus(error.message);
  }
});

refreshBtn.addEventListener("click", loadUsers);
loadUsers().catch((error) => setStatus(error.message));
