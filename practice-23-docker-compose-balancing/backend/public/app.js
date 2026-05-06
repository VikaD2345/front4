const probeBtn = document.querySelector("#probeBtn");
const responsesEl = document.querySelector("#responses");
const responses = [];

async function probeBackend() {
  const response = await fetch("/api/backend");
  const data = await response.json();
  responses.unshift(data);
  responses.splice(8);
  responsesEl.innerHTML = responses
    .map(
      (item) => `
        <div class="row">
          <strong>${item.serverId}</strong>
          <span>${item.service}</span>
          <span>${new Date(item.timestamp).toLocaleTimeString("ru-RU")}</span>
        </div>
      `
    )
    .join("");
}

probeBtn.addEventListener("click", probeBackend);
probeBackend().catch(() => {
  responsesEl.innerHTML = "<p>Запустите проект через docker compose up --build.</p>";
});
