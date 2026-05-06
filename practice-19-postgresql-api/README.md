# Практическое занятие 19

Сайт магазина ноутбуков с интерфейсом управления клиентами и хранением данных в PostgreSQL.

## Требования

- Node.js 18+
- PostgreSQL
- База данных `practice19`

## Запуск

```bash
npm install
cp .env.example .env
npm start
```

По умолчанию сайт работает на `http://localhost:3000`.

Фронтенд лежит в папке `public/` и подключается к API этого же проекта.

## Маршруты

| Метод | Адрес | Описание |
| --- | --- | --- |
| POST | `/api/users` | Создать клиента |
| GET | `/api/users` | Получить список клиентов |
| GET | `/api/users/:id` | Получить клиента по id |
| PATCH | `/api/users/:id` | Обновить клиента |
| DELETE | `/api/users/:id` | Удалить клиента |

Минимальные поля клиента: `id`, `first_name`, `last_name`, `age`, `created_at`, `updated_at`.

## Пример запроса

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Ivan\",\"last_name\":\"Petrov\",\"age\":20}"
```
