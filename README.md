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

Реализована схема, которую ты и просил:

- `refresh_token` не хранится в `localStorage` и не доступен из JS;
- backend кладет его в cookie через `Set-Cookie`;
- frontend работает с cookie только косвенно, через `credentials: 'include'`;
- `access_token` хранится только в памяти React-приложения;
- после F5 фронтенд поднимает сессию заново через `/auth/refresh`.

Это заметно безопаснее, чем хранить оба токена в `localStorage`.

## Запуск

```bash
npm install
cp .env.example .env
npm run dev
```

## Важные замечания по backend

Во время сборки фронта нашлись два места, где backend уже рабочий, но UX пока не идеален:

1. **Тренер не может получить список клиентов внутри конкретного слота**
   - Сейчас есть только `GET /trainer/slots` и действия по `plan_item_id`.
   - Для нормальной работы страницы тренера лучше добавить endpoint:
     - `GET /trainer/slots/{slot_id}/plan-items`

2. **Админу неудобно создавать тренера**
   - Сейчас `POST /admin/trainers` требует `user_id`.
   - Но в новом публичном роутинге нет удобного списка/поиска пользователей.
   - Стоит добавить хотя бы:
     - `GET /admin/users`
     - `POST /admin/users`
     - `POST /admin/users/{id}/roles`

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

## Что можно сделать следующим шагом

- добавить UI-kit или design system;
- разбить большие admin страницы на более мелкие компоненты;
- добавить react-query для кэша и инвалидации;
- сделать полноценный тренерский экран со списком клиентов в слоте, когда backend отдаст нужный endpoint;
- добавить chart-компоненты для визуализации динамики нормативов.


## npm install issue fix
If installation hangs, this build should be used instead of the previous archive because the old `package-lock.json` was generated in a private environment. This archive intentionally removes the lockfile and pins npm registry to the public npm registry via `.npmrc`.


## Device ID and auth sessions

The backend requires the `X-Device-ID` header for auth-related requests.
The frontend generates a stable device id in browser `localStorage` and sends it automatically on every request.

If you clear browser storage, the app will be seen as a new device session.
