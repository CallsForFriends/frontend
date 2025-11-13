# ItmoCalls - Frontend

Веб-приложение для видеозвонков между студентами ИТМО. Позволяет искать пользователей, управлять избранными контактами и совершать видеозвонки через WebRTC.

## 🚀 Возможности

- 🔐 **Аутентификация** - вход через API с сохранением сессии
- 👥 **Поиск пользователей** - поиск по ID, группе или ФИО
- ⭐ **Избранные контакты** - быстрое добавление часто используемых контактов
- 📞 **Видеозвонки** - видеозвонки через WebRTC с поддержкой signaling сервера
- 🟢 **Онлайн статус** - отображение статуса пользователей в реальном времени
- 👥 **Группы** - автоматическое отображение участников вашей группы

## 🛠 Технологический стек

- **React 19** - UI библиотека
- **TypeScript** - типизация
- **Vite** - сборщик и dev-сервер
- **React Router** - маршрутизация
- **Zustand** - управление состоянием
- **TanStack Query** - работа с API и кэширование
- **Axios** - HTTP клиент
- **WebRTC** - видеозвонки
- **WebSocket** - signaling для видеозвонков

## 📋 Требования

- **Node.js** версии 18 или выше
- **npm** или **yarn** для управления зависимостями

## 🔧 Установка и запуск

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd front-callsForFriends
```

### 2. Установка зависимостей

```bash
npm install
```

или

```bash
yarn install
```

### 3. Запуск в режиме разработки

```bash
npm run dev
```

Приложение будет доступно по адресу `http://localhost:3000`

В режиме разработки Vite автоматически проксирует запросы:
- `/api/*` → `https://itmo-calls.ru/api/*`
- `/signaling-api/*` → `https://itmo-calls.ru/api/*`

### 4. Сборка для production

```bash
npm run build
```

Собранные файлы будут находиться в директории `dist/`.

### 5. Просмотр production сборки

```bash
npm run preview
```

## 📁 Структура проекта

```
src/
├── api/              # API клиенты (auth, users, client)
├── assets/           # Статические ресурсы
├── components/       # React компоненты
│   ├── SearchBar/   # Компонент поиска
│   ├── UserCard/    # Карточка пользователя
│   └── VideoCall/   # Компоненты видеозвонка
├── hooks/            # Кастомные React хуки
├── pages/            # Страницы приложения
│   ├── LoginPage/   # Страница входа
│   ├── HomePage/    # Главная страница
│   └── CallPage/    # Страница видеозвонка
├── services/         # Сервисы (WebRTC, Signaling)
├── store/            # Zustand хранилища
├── types/            # TypeScript типы
└── utils/            # Утилиты
```

## 🔌 API и конфигурация

### API Endpoints

Приложение использует следующие API endpoints:

- **Base URL**: `https://itmo-calls.ru/api/v1`
- **WebSocket Signaling**: `wss://itmo-calls.ru/signalling`

### Конфигурация прокси (для разработки)

Прокси настраивается в `vite.config.ts`:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'https://itmo-calls.ru',
      changeOrigin: true,
    },
    '/signaling-api': {
      target: 'https://itmo-calls.ru',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/signaling-api/, '/api'),
    },
  },
}
```

## 📝 Доступные скрипты

- `npm run dev` - запуск dev-сервера на порту 3000
- `npm run build` - сборка production версии
- `npm run preview` - предпросмотр production сборки
- `npm run lint` - проверка кода линтером

## 🌐 Развертывание

### Production сборка

1. Выполните сборку:
   ```bash
   npm run build
   ```

2. Файлы в директории `dist/` готовы к развертыванию на любом статическом хостинге:
   - Vercel
   - Netlify
   - GitHub Pages
   - Nginx
   - Apache

### Настройка для production

При развертывании убедитесь, что:

1. **API прокси настроен** на вашем веб-сервере для маршрутов `/api/*` и `/signaling-api/*`
2. **HTTPS включен** (WebRTC требует безопасное соединение)
3. **WebSocket соединения разрешены** для signaling сервера

### Пример конфигурации Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass https://itmo-calls.ru;
        proxy_set_header Host itmo-calls.ru;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /signaling-api {
        proxy_pass https://itmo-calls.ru/api;
        proxy_set_header Host itmo-calls.ru;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 🔒 Безопасность

- Токены аутентификации хранятся в `localStorage`
- Все API запросы используют `withCredentials: true` для поддержки cookies
- Автоматический logout при получении 401/403 ошибок
- HTTPS обязателен для работы WebRTC

## 🐛 Решение проблем

### Проблемы с видеозвонками

- Убедитесь, что используете HTTPS (WebRTC требует безопасное соединение)
- Проверьте, что браузер поддерживает WebRTC
- Проверьте настройки камеры и микрофона в браузере

### Проблемы с подключением к API

- Проверьте, что прокси правильно настроен в `vite.config.ts`
- Убедитесь, что сервер API доступен
- Проверьте CORS настройки на сервере

### Проблемы со сборкой

- Убедитесь, что используете Node.js версии 18+
- Удалите `node_modules` и `package-lock.json`, затем выполните `npm install` заново
- Проверьте, что все зависимости установлены корректно

## 👥 Разработка

Для разработки рекомендуется:

1. Использовать современный редактор с поддержкой TypeScript (VS Code, WebStorm)
2. Установить расширения для ESLint и Prettier
3. Следовать существующим паттернам кода в проекте
4. Писать типизированный код (TypeScript)


