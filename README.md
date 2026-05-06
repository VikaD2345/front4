# Отчет по практическим работам 19-24

## Тема проекта

**Магазин ноутбуков NovaBook**

В рамках практических работ реализован набор отдельных проектов и итоговый объединенный сайт магазина ноутбуков. Каждый проект находится в отдельной папке и может запускаться самостоятельно. Итоговая практика 24 объединяет функциональность практик 19-23 в одном интерфейсе без перехода на отдельные сайты.

## Структура проекта

```text
D:\front4
├── practice-19-postgresql-api
├── practice-20-mongodb-api
├── practice-21-redis-cache
├── practice-22-load-balancing
├── practice-23-docker-compose-balancing
└── practice-24-control-work-4
```

## Подробная карта файлов

| Папка | Основные файлы | Назначение |
| --- | --- | --- |
| `practice-19-postgresql-api` | `server.js`, `schema.sql`, `public/`, `package.json` | Сайт и API клиентов на PostgreSQL |
| `practice-20-mongodb-api` | `server.js`, `public/`, `package.json` | Сайт и API клиентов на MongoDB |
| `practice-21-redis-cache` | `server.js`, `public/`, `package.json` | Авторизация, роли, каталог ноутбуков и Redis-кэш |
| `practice-22-load-balancing` | `backend.js`, `nginx.conf`, `haproxy.cfg`, `public/` | Backend-серверы и балансировка нагрузки |
| `practice-23-docker-compose-balancing` | `docker-compose.yml`, `nginx.conf`, `backend/Dockerfile`, `backend/server.js`, `backend/public/` | Контейнерная версия балансировки |
| `practice-24-control-work-4` | `server.js`, `Dockerfile`, `docker-compose.yml`, `public/` | Итоговый единый сайт магазина |

## Используемые технологии

- Node.js
- Express
- PostgreSQL
- MongoDB
- Redis
- JWT
- Nginx
- Docker
- Docker Compose
- HTML, CSS, JavaScript

## Ссылки для запуска

| Практика | Адрес | Назначение |
| --- | --- | --- |
| 19 | `http://localhost:3000` | Клиенты магазина через PostgreSQL |
| 20 | `http://localhost:3020` | Клиенты магазина через MongoDB |
| 21 | `http://localhost:3021` | Авторизация, роли, каталог и Redis-кэш |
| 22 | `http://localhost:3022` | Балансировка через Nginx |
| 23 | `http://localhost:3023` | Docker Compose + Nginx + backend-контейнеры |
| 24 | `http://localhost:3024` | Единый итоговый сайт магазина |

## Практическая работа 19

### Тема

Работа с реляционной СУБД PostgreSQL.

### Реализовано

В папке `practice-19-postgresql-api` создан отдельный проект сайта магазина ноутбуков. Реализована клиентская база покупателей с хранением данных в PostgreSQL.

### Где что находится

```text
practice-19-postgresql-api
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env.example
├── package.json
├── README.md
├── schema.sql
└── server.js
```

Описание файлов:

- `server.js` — основной Express-сервер. В нем описано подключение к PostgreSQL, создание таблицы `users`, REST API и раздача frontend-файлов.
- `schema.sql` — SQL-схема таблицы пользователей. Файл показывает структуру таблицы, поля и индекс.
- `public/index.html` — страница сайта для работы с клиентами.
- `public/styles.css` — оформление страницы.
- `public/app.js` — frontend-логика: загрузка клиентов, создание, редактирование и удаление.
- `.env.example` — пример переменных окружения.
- `package.json` — зависимости и команда запуска.

### Как работает

Пользователь открывает сайт на `http://localhost:3000`, добавляет клиента через форму, frontend отправляет запрос на `/api/users`, а сервер сохраняет запись в PostgreSQL. При обновлении списка frontend получает данные из базы и отображает карточки клиентов.

Функциональность:

- добавление клиента;
- просмотр списка клиентов;
- получение клиента по id;
- обновление данных клиента;
- удаление клиента;
- frontend-интерфейс для работы с клиентами.

### Сущность клиента

| Поле | Описание |
| --- | --- |
| `id` | Уникальный идентификатор |
| `first_name` | Имя клиента |
| `last_name` | Фамилия клиента |
| `age` | Возраст |
| `created_at` | Время создания |
| `updated_at` | Время обновления |

### API

| Метод | Маршрут | Описание |
| --- | --- | --- |
| `POST` | `/api/users` | Создание клиента |
| `GET` | `/api/users` | Получение списка клиентов |
| `GET` | `/api/users/:id` | Получение клиента по id |
| `PATCH` | `/api/users/:id` | Обновление клиента |
| `DELETE` | `/api/users/:id` | Удаление клиента |

### Проверка выполнения ТЗ

Для проверки нужно:

1. Открыть `http://localhost:3000`.
2. Добавить клиента.
3. Убедиться, что клиент появился в списке.
4. Проверить, что данные сохраняются в PostgreSQL.
5. Выполнить `GET /api/users` и увидеть список клиентов.

### Docker-команды

```powershell
docker pull postgres:16
docker run -d --name practice19-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=practice19 -p 55432:5432 postgres:16
```

### Запуск проекта

```powershell
cd D:\front4\practice-19-postgresql-api
npm install
$env:DATABASE_URL="postgres://postgres:password@127.0.0.1:55432/practice19"
npm start
```

## Практическая работа 20

### Тема

Работа с NoSQL СУБД MongoDB.

### Реализовано

В папке `practice-20-mongodb-api` создан отдельный проект сайта магазина ноутбуков. Реализована клиентская база покупателей с хранением данных в MongoDB через Mongoose.

### Где что находится

```text
practice-20-mongodb-api
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env.example
├── package.json
├── README.md
└── server.js
```

Описание файлов:

- `server.js` — Express-сервер и подключение к MongoDB. В нем описана Mongoose-схема клиента, REST API и fallback-режим на случай недоступности MongoDB.
- `public/index.html` — интерфейс управления клиентами.
- `public/styles.css` — стили сайта.
- `public/app.js` — frontend-логика CRUD-операций.
- `.env.example` — пример настройки `MONGODB_URI`.
- `package.json` — зависимости проекта.

### Как работает

Сайт открывается на `http://localhost:3020`. При создании клиента данные отправляются на backend, где Mongoose сохраняет документ в MongoDB. В отличие от PostgreSQL, MongoDB хранит записи как документы, а идентификатор клиента создается как ObjectId.

Функциональность:

- добавление клиента;
- просмотр клиентов;
- получение клиента по id;
- обновление клиента;
- удаление клиента;
- frontend-интерфейс;
- подключение к MongoDB.

### API

| Метод | Маршрут | Описание |
| --- | --- | --- |
| `POST` | `/api/users` | Создание клиента |
| `GET` | `/api/users` | Получение списка клиентов |
| `GET` | `/api/users/:id` | Получение клиента по id |
| `PATCH` | `/api/users/:id` | Обновление клиента |
| `DELETE` | `/api/users/:id` | Удаление клиента |

### Проверка выполнения ТЗ

Для проверки нужно:

1. Запустить контейнер MongoDB.
2. Открыть `http://localhost:3020`.
3. Добавить клиента.
4. Проверить `/health`, он должен вернуть `database: "mongodb"`.
5. Получить список клиентов через `/api/users`.

### Docker-команды

```powershell
docker pull mongo:7
docker run -d --name practice20-mongo -p 27017:27017 mongo:7
```

### Запуск проекта

```powershell
cd D:\front4\practice-20-mongodb-api
npm install
$env:PORT="3020"
$env:MONGODB_URI="mongodb://127.0.0.1:27017/practice20"
npm start
```

Проверка:

```powershell
curl http://localhost:3020/health
```

Ожидаемый ответ:

```json
{"status":"ok","database":"mongodb"}
```

## Практическая работа 21

### Тема

Кэширование запросов с использованием Redis.

### Реализовано

В папке `practice-21-redis-cache` создан отдельный проект магазина ноутбуков с авторизацией, ролями и кэшированием каталога.

### Где что находится

```text
practice-21-redis-cache
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env.example
├── package.json
├── README.md
└── server.js
```

Описание файлов:

- `server.js` — сервер приложения. В нем реализованы пользователи, товары, JWT-авторизация, refresh-токены, роли, Redis-кэш и API.
- `public/index.html` — интерфейс регистрации, входа и работы с каталогом.
- `public/styles.css` — оформление интерфейса.
- `public/app.js` — frontend-логика авторизации, загрузки каталога, добавления товаров и просмотра пользователей.
- `.env.example` — пример переменных окружения для Redis и JWT-секретов.
- `package.json` — зависимости проекта.

### Как работает

Пользователь регистрируется, входит в систему и получает access token. После этого он может загрузить каталог ноутбуков. При первом запросе данные приходят с сервера, а при повторном запросе возвращаются из Redis-кэша. В ответе видно поле `source`, которое показывает источник данных: `server` или `cache`.

Роли:

- `user` — покупатель, может просматривать каталог;
- `seller` — продавец, может создавать и изменять товары;
- `admin` — администратор, может работать с пользователями и товарами.

Функциональность:

- регистрация пользователя;
- авторизация пользователя;
- JWT access и refresh токены;
- роли `user`, `seller`, `admin`;
- каталог ноутбуков;
- добавление товаров продавцом или администратором;
- Redis-кэширование маршрутов чтения;
- очистка кэша при изменении данных;
- frontend-интерфейс.

### Кэшируемые маршруты

| Метод | Маршрут | Время кэша | Описание |
| --- | --- | --- | --- |
| `GET` | `/api/users` | 1 минута | Список пользователей |
| `GET` | `/api/users/:id` | 1 минута | Пользователь по id |
| `GET` | `/api/products` | 10 минут | Список ноутбуков |
| `GET` | `/api/products/:id` | 10 минут | Ноутбук по id |

### Основные маршруты

| Метод | Маршрут | Описание |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Регистрация пользователя |
| `POST` | `/api/auth/login` | Вход пользователя |
| `POST` | `/api/auth/refresh` | Обновление токенов |
| `GET` | `/api/users` | Получение пользователей, кэш 1 минута |
| `GET` | `/api/products` | Получение ноутбуков, кэш 10 минут |
| `POST` | `/api/products` | Создание ноутбука |

### Проверка выполнения ТЗ

Для проверки нужно:

1. Запустить Redis.
2. Открыть `http://localhost:3021`.
3. Зарегистрироваться и войти.
4. Загрузить каталог первый раз и увидеть `source: server`.
5. Загрузить каталог повторно и увидеть `source: cache`.
6. Проверить `/health`, он должен вернуть `cache: "redis"`.

### Docker-команды

```powershell
docker pull redis:7-alpine
docker run -d --name practice21-redis -p 6379:6379 redis:7-alpine
```

Проверка Redis:

```powershell
docker exec practice21-redis redis-cli ping
```

Ожидаемый ответ:

```text
PONG
```

### Запуск проекта

```powershell
cd D:\front4\practice-21-redis-cache
npm install
$env:PORT="3021"
$env:REDIS_URL="redis://127.0.0.1:6379"
npm start
```

Проверка:

```powershell
curl http://localhost:3021/health
```

Ожидаемый ответ:

```json
{"status":"ok","cache":"redis"}
```

## Практическая работа 22

### Тема

Балансировка нагрузки в веб-приложениях.

### Реализовано

В папке `practice-22-load-balancing` создан отдельный проект с несколькими backend-серверами каталога ноутбуков и балансировкой через Nginx.

### Где что находится

```text
practice-22-load-balancing
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── backend.js
├── balancer-demo.js
├── haproxy.cfg
├── nginx.conf
├── package.json
└── README.md
```

Описание файлов:

- `backend.js` — backend-сервер каталога. Один и тот же файл запускается несколько раз на разных портах.
- `nginx.conf` — конфигурация Nginx с upstream-группой, основными серверами и backup-сервером.
- `haproxy.cfg` — альтернативный пример балансировки через HAProxy.
- `balancer-demo.js` — дополнительный Node.js demo-балансировщик на случай, если Nginx недоступен локально.
- `public/index.html` — интерфейс проверки балансировки.
- `public/app.js` — отправляет запросы к `/api/backend` и показывает, какой сервер ответил.
- `public/styles.css` — оформление страницы.

### Как работает

Запускаются три backend-сервера. Nginx принимает запросы на порту `3022` и распределяет их между `backend-1` и `backend-2`. Сервер `backup` используется как резервный. При нескольких запросах можно увидеть, что ответы приходят от разных backend-серверов.

Функциональность:

- подготовлены три backend-сервера;
- backend-серверы работают на разных портах;
- настроен Nginx как балансировщик нагрузки;
- реализована проверка распределения запросов;
- добавлены `max_fails` и `fail_timeout`;
- добавлен конфигурационный пример HAProxy;
- есть frontend-интерфейс для проверки ответов backend-серверов.

### Порты

| Сервис | Порт |
| --- | --- |
| `backend-1` | `3030` |
| `backend-2` | `3031` |
| `backup` | `3032` |
| Nginx | `3022` |

### Конфигурация отказоустойчивости

В `nginx.conf` указаны параметры:

```nginx
max_fails=2
fail_timeout=30s
```

Это значит, что если backend дважды подряд не отвечает, Nginx временно исключает его из обработки запросов.

### Запуск backend-серверов

```powershell
cd D:\front4\practice-22-load-balancing
npm install
$env:PORT="3030"; $env:SERVER_ID="backend-1"; node backend.js
$env:PORT="3031"; $env:SERVER_ID="backend-2"; node backend.js
$env:PORT="3032"; $env:SERVER_ID="backup"; node backend.js
```

### Запуск Nginx

```powershell
docker pull nginx:1.27-alpine
docker run -d --name practice22-nginx -p 3022:80 -v "D:/front4/practice-22-load-balancing/nginx.conf:/etc/nginx/nginx.conf:ro" nginx:1.27-alpine
```

### Проверка балансировки

```powershell
curl http://localhost:3022/api/backend
curl http://localhost:3022/api/backend
curl http://localhost:3022/api/backend
```

Ответы должны приходить от разных backend-серверов.

## Практическая работа 23

### Тема

Контейнеризация приложений с Docker и Docker Compose.

### Реализовано

В папке `practice-23-docker-compose-balancing` создан отдельный проект магазина ноутбуков, где все компоненты запускаются через Docker Compose.

### Где что находится

```text
practice-23-docker-compose-balancing
├── backend
│   ├── public
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── app.js
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── docker-compose.yml
├── nginx.conf
├── package.json
└── README.md
```

Описание файлов:

- `docker-compose.yml` — описывает Nginx и три backend-контейнера.
- `nginx.conf` — балансировка между backend-контейнерами по именам сервисов Docker Compose.
- `backend/Dockerfile` — инструкция сборки backend-образа.
- `backend/server.js` — backend-сервер каталога ноутбуков.
- `backend/public/` — frontend-интерфейс сайта внутри контейнеров.
- `package.json` — команды запуска Docker Compose.

### Как работает

Docker Compose поднимает четыре контейнера:

- `nginx`;
- `backend1`;
- `backend2`;
- `backend3`.

Nginx обращается к backend-сервисам по их именам внутри Docker-сети. Пользователь открывает `http://localhost:3023`, а Nginx распределяет запросы между backend-контейнерами.

Функциональность:

- Nginx в отдельном контейнере;
- `backend1` в отдельном контейнере;
- `backend2` в отдельном контейнере;
- `backend3` как резервный backend;
- балансировка запросов через Nginx;
- frontend-интерфейс;
- Dockerfile для backend;
- общий `docker-compose.yml`.

### Docker Compose

```powershell
cd D:\front4\practice-23-docker-compose-balancing
docker compose up --build -d
```

### Проверка

```powershell
curl http://localhost:3023/api/backend
curl http://localhost:3023/api/backend
curl http://localhost:3023/api/backend
```

Ответы должны чередоваться между backend-контейнерами.

### Проверка выполнения ТЗ

Для проверки нужно:

1. Запустить `docker compose up --build -d`.
2. Открыть `http://localhost:3023`.
3. Несколько раз нажать кнопку проверки контейнера.
4. Убедиться, что отвечают разные backend-контейнеры.

## Практическая работа 24

### Тема

Контрольная работа N4. Объединение практик 19-23.

### Реализовано

В папке `practice-24-control-work-4` создан итоговый единый сайт магазина ноутбуков. Он объединяет функциональность практик 19-23 в одном интерфейсе без перехода на отдельные сайты.

### Где что находится

```text
practice-24-control-work-4
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .dockerignore
├── check-structure.js
├── docker-compose.yml
├── Dockerfile
├── package.json
├── README.md
└── server.js
```

Описание файлов:

- `server.js` — итоговый сервер NovaBook. Он раздает frontend, отдает данные каталога, проверяет статусы сервисов и проксирует запросы к практикам 19-23.
- `public/index.html` — единый интерфейс магазина.
- `public/styles.css` — оформление итогового сайта.
- `public/app.js` — логика каталога, корзины, оформления заказа, клиентов, авторизации, кэша и проверки серверов.
- `Dockerfile` — сборка контейнера итогового сайта.
- `docker-compose.yml` — запуск итогового сайта в Docker Compose.
- `check-structure.js` — проверка наличия всех папок практик.
- `.dockerignore` — исключения для Docker-сборки.

### Как устроено объединение

Итоговый сайт не открывает отдельные сайты практик. Вместо этого он обращается к ним через собственные маршруты:

```text
/api/proxy/practice19/...
/api/proxy/practice20/...
/api/proxy/practice21/...
/api/proxy/practice22/...
/api/proxy/practice23/...
```

Таким образом пользователь работает только на `http://localhost:3024`, а сайт сам отправляет запросы к нужным сервисам.

Функциональность итогового сайта:

- витрина ноутбуков;
- добавление товаров в корзину;
- просмотр корзины;
- удаление товаров из корзины;
- очистка корзины;
- оформление заказа;
- генерация номера заказа;
- добавление клиентов в основную базу;
- добавление клиентов в гибкую базу;
- просмотр клиентов из PostgreSQL;
- просмотр клиентов из MongoDB;
- регистрация пользователя;
- вход пользователя;
- загрузка кэшируемого каталога;
- отображение источника данных каталога;
- проверка состояния модулей магазина;
- проверка серверов каталога через балансировку;
- Dockerfile;
- docker-compose.yml.

### Разделы итогового сайта

| Раздел | Что делает |
| --- | --- |
| Витрина магазина | Показывает ноутбуки и добавляет их в корзину |
| Корзина заказа | Показывает выбранные товары, количество и сумму |
| Оформление покупки | Собирает имя, телефон, адрес, доставку и оплату |
| Клиенты магазина | Добавляет и показывает клиентов из двух баз |
| Личный кабинет | Регистрация, вход и загрузка кэшируемого каталога |
| Состояние системы | Проверяет, работают ли модули магазина |
| Проверка серверов каталога | Показывает ответы балансируемых backend-серверов |

### Корзина и заказ

В итоговом сайте реализована полноценная корзина:

- добавление товара;
- подсчет количества;
- сумма по позиции;
- общая сумма;
- удаление товара;
- очистка корзины;
- оформление заказа;
- генерация номера заказа.

После оформления заказа отображается:

- номер заказа;
- имя покупателя;
- телефон;
- адрес доставки;
- способ доставки;
- способ оплаты;
- список товаров;
- итоговая сумма.

### Запуск через Docker Compose

```powershell
cd D:\front4\practice-24-control-work-4
docker compose up --build -d
```

### Проверка

```powershell
curl http://localhost:3024
curl http://localhost:3024/api/status
```

Ожидается, что все модули магазина будут иметь статус `ok: true`.

## Итоговое соответствие ТЗ

| Практика | Требование | Статус |
| --- | --- | --- |
| 19 | CRUD клиентов через PostgreSQL | Выполнено |
| 20 | CRUD клиентов через MongoDB | Выполнено |
| 21 | Redis-кэширование маршрутов | Выполнено |
| 22 | Nginx-балансировка и backup backend | Выполнено |
| 23 | Docker Compose + Nginx + backend-контейнеры | Выполнено |
| 24 | Объединение практик 19-23 в итоговый проект | Выполнено |

## Что должно быть запущено для полной работы

| Модуль | Что должно работать | Проверка |
| --- | --- | --- |
| Основная база клиентов | `practice19-postgres` и сервер 19-й | `http://localhost:3000/health` |
| Гибкая база клиентов | `practice20-mongo` и сервер 20-й | `http://localhost:3020/health` |
| Быстрый каталог | `practice21-redis` и сервер 21-й | `http://localhost:3021/health` |
| Балансировка каталога | backend 3030-3032 и Nginx 3022 | `http://localhost:3022/api/backend` |
| Контейнерная витрина | Docker Compose практики 23 | `http://localhost:3023/api/backend` |
| Итоговый сайт | Docker Compose практики 24 | `http://localhost:3024` |

## Быстрый запуск всех контейнеров

```powershell
docker start practice19-postgres
docker start practice20-mongo
docker start practice21-redis
docker start practice22-nginx
```

Для практики 23:

```powershell
cd D:\front4\practice-23-docker-compose-balancing
docker compose up -d
```

Для практики 24:

```powershell
cd D:\front4\practice-24-control-work-4
docker compose up --build -d
```

## Заключение

В результате выполнения практических работ разработан набор проектов по теме магазина ноутбуков. Каждая практика находится в отдельной папке и является самостоятельным проектом. Итоговая практика 24 объединяет все ключевые возможности в одном сайте: работу с базами данных, кэширование, авторизацию, балансировку, Docker Compose, корзину и оформление заказа.
