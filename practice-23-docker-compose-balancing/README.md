# Практическое занятие 23

Сайт магазина ноутбуков с несколькими backend-серверами и балансировкой через Nginx, развернутый в Docker Compose.

## Состав

- `backend/` — Node.js backend-образ сервиса каталога ноутбуков.
- `backend/public/` — фронтенд магазина и панель проверки контейнеров.
- `docker-compose.yml` — три backend-контейнера и контейнер Nginx.
- `nginx.conf` — upstream с двумя основными backend и одним backup.

## Запуск

```bash
docker compose up --build
```

После запуска сайт доступен по адресу:

```bash
http://localhost:3023
```

API-проверка backend-контейнеров:

```bash
curl http://localhost:3023/api/backend
```

Повторные запросы должны распределяться между `backend-1` и `backend-2`. `backup` используется при недоступности основных серверов.
