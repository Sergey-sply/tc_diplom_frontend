# Training Center Frontend

Фронтенд для нового backend проекта центра подготовки кадров.

## Технологии

- Vite
- React
- TypeScript
- CSS без UI-фреймворков
- `fetch` API без axios

## Что реализовано

- публичный каталог курсов;
- регистрация и вход;
- хранение `refresh_token` в `httpOnly` cookie со стороны backend;
- хранение `access_token` только в памяти фронтенда;
- автоматический bootstrap сессии через `POST /auth/refresh` после перезагрузки страницы;
- авто-refresh access token при `401` на защищенных запросах;
- кабинет клиента:
  - анкета,
  - зачисления,
  - план занятий,
  - история нормативов;
- кабинет тренера:
  - профиль,
  - список слотов,
  - отметка посещаемости,
  - запись нормативов;
- кабинет администратора:
  - активности,
  - нормативы,
  - курсы,
  - тренеры,
  - шаблоны слотов,
  - генерация слотов.

## Безопасность авторизации


- `refresh_token` не хранится в `localStorage` и не доступен из JS;
- backend кладет его в cookie через `Set-Cookie`;
- frontend работает с cookie только косвенно, через `credentials: 'include'`;
- `access_token` хранится только в памяти React-приложения;
- после F5 фронтенд поднимает сессию заново через `/auth/refresh`.

## Запуск

```bash
npm install
cp .env.example .env
npm run dev
```
## Структура

```text
src/
  api/            # HTTP слой и обертки над endpoint'ами backend
  components/     # общие UI-компоненты и layout
  context/        # AuthContext
  hooks/          # useAuth
  lib/            # jwt/format helpers
  pages/          # страницы public/client/trainer/admin/auth
  types/          # TS типы запросов и ответов
```

