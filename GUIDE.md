# 📱 FitApp — Полная инструкция

---

## ШАГ 1 — Установи инструменты (один раз)

### Node.js
1. Иди на https://nodejs.org
2. Скачай версию **LTS** (левая кнопка)
3. Установи с дефолтными настройками
4. Проверь в терминале: `node --version` → должно показать v18 или v20

### Expo CLI
Открой **PowerShell** или **Командную строку** и введи:
```
npm install -g expo-cli eas-cli
```

### Expo Go на iPhone
Скачай приложение **Expo Go** из App Store (бесплатно)

---

## ШАГ 2 — Запусти бэкенд

```powershell
# Распакуй fitness-app-backend-clean.zip
# Зайди в папку backend
cd путь\к\fitness-app\backend

# Создай .env файл (скопируй из .env.example и отредактируй)
copy .env.example .env

# Установи зависимости
pip install -r requirements.txt

# Заполни базу упражнениями
python -m app.seed

# Запусти сервер
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

✅ Swagger документация: http://localhost:8000/docs
Там можно вручную потыкать все эндпоинты.

---

## ШАГ 3 — Запусти мобилку

```powershell
# Зайди в папку mobile
cd путь\к\fitness-app\mobile

# Установи зависимости
npm install

# Запусти
npx expo start
```

В терминале появится **QR-код**.

**На iPhone:**
1. Открой камеру
2. Наведи на QR-код
3. Нажми на уведомление — откроется Expo Go
4. Приложение загрузится на телефоне 🎉

> ⚠️ Телефон и ПК должны быть в одной Wi-Fi сети!

---

## ШАГ 4 — Подключи мобилку к бэкенду

Открой файл `mobile/src/services/api.js`

Найди строку:
```js
const BASE_URL = 'http://localhost:8000';
```

Замени `localhost` на **IP-адрес своего ПК** в локальной сети.

Узнать IP: в PowerShell введи `ipconfig` → ищи **IPv4 Address** (обычно 192.168.x.x)

```js
const BASE_URL = 'http://192.168.1.100:8000'; // твой IP
```

---

## ШАГ 5 — Деплой бэкенда на Railway (чтобы работало без домашнего ПК)

1. Зарегистрируйся на https://railway.app (бесплатный план есть)
2. Создай новый проект → **Deploy from GitHub repo**
3. Запушь папку `backend` на GitHub
4. В Railway укажи:
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Environment variables: `SECRET_KEY`, `DATABASE_URL` (PostgreSQL — Railway даст)
5. Railway выдаст тебе URL типа `https://fitness-app-xxx.railway.app`
6. Замени BASE_URL в `api.js` на этот URL

---

## ШАГ 6 — Публикация в App Store

### Что нужно:
- Аккаунт разработчика Apple — **$99/год** (https://developer.apple.com)
- EAS Build (облачная сборка от Expo — не нужен Mac)

### Команды:
```powershell
# Войди в Expo аккаунт (зарегистрируйся на expo.dev)
eas login

# Настрой сборку
eas build:configure

# Собери для iOS (занимает 10-20 мин, делается в облаке)
eas build --platform ios

# Отправь в App Store
eas submit --platform ios
```

### Что нужно для App Store:
- Иконка 1024x1024px (PNG без прозрачности)
- Скриншоты для iPhone 6.7" и 5.5"
- Описание приложения
- Политика конфиденциальности (можно сгенерировать)

---

## ШАГ 7 — Публикация в Google Play

- Аккаунт разработчика Google — **$25 разово** (https://play.google.com/console)

```powershell
# Собери APK/AAB для Android
eas build --platform android

# Отправь в Play Store
eas submit --platform android
```

---

## Структура проекта

```
fitness-app/
├── backend/          ← FastAPI сервер
│   ├── app/
│   │   ├── main.py       ← точка входа
│   │   ├── models.py     ← таблицы БД
│   │   ├── auth.py       ← JWT авторизация
│   │   ├── config.py     ← настройки из .env
│   │   ├── seed.py       ← тестовые данные
│   │   └── routers/      ← эндпоинты по разделам
│   └── requirements.txt
│
└── mobile/           ← React Native приложение
    ├── App.js            ← корень приложения
    ├── src/
    │   ├── screens/      ← экраны (Home, Exercises, Feed, Profile)
    │   ├── components/   ← переиспользуемые UI блоки
    │   ├── navigation/   ← навигация между экранами
    │   ├── services/     ← запросы к API
    │   ├── context/      ← глобальное состояние (авторизация)
    │   └── theme/        ← цвета, отступы, шрифты
    └── package.json
```

---

## Частые вопросы

**Q: Expo Go показывает ошибку сети**
A: Проверь что бэкенд запущен и IP в api.js правильный

**Q: `npm install` зависает**
A: Удали папку `node_modules` и файл `package-lock.json`, запусти снова

**Q: Как посмотреть логи бэкенда?**
A: Они выводятся прямо в терминал где запущен uvicorn

**Q: Как сбросить базу данных?**
A: Удали файл `fitness_app.db` и запусти `python -m app.seed` снова
