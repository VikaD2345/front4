# Практическое занятие 22

Сайт магазина ноутбуков с тестовой системой балансировки нагрузки.

## Состав

- `backend.js` — backend-сервер каталога ноутбуков на Node.js.
- `public/` — фронтенд магазина и панель проверки backend-ответов.
- `nginx.conf` — балансировка Nginx: два основных сервера и один резервный.
- `haproxy.cfg` — альтернативный пример балансировки через HAProxy.

## Запуск backend-серверов

Откройте три терминала:

```bash
npm install
npm run start:3030
npm run start:3031
npm run start:3032
```

## Проверка Nginx

Подключите `nginx.conf` к Nginx и откройте сайт:

```bash
http://localhost:3022
```

Для API-проверки выполните несколько запросов:

```bash
curl http://localhost:3022/api/backend
curl http://localhost:3022/api/backend
curl http://localhost:3022/api/backend
```

Ответы должны приходить от разных backend-серверов. В конфигурации добавлены `max_fails=2` и `fail_timeout=30s`.

Если Nginx недоступен локально, можно открыть demo-балансировщик:

```bash
npm run start:balancer-demo
```

Он использует те же backend-серверы и доступен на `http://localhost:3022`.

## Проверка HAProxy

Запустите HAProxy с `haproxy.cfg` и проверьте:

```bash
curl http://localhost:3023/api/backend
```
