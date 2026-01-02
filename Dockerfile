# --- Stage 1: Build ---
FROM node:20-alpine AS builder

# Робоча папка всередині контейнера
WORKDIR /app

# Копіюємо файли залежностей
COPY package*.json ./

# Встановлюємо залежності (включно з devDependencies для build)
RUN npm install

# Копіюємо весь код
COPY . .

# Збираємо проект (створюється папка dist)
RUN npm run build

# --- Stage 2: Production Run ---
FROM node:20-alpine

WORKDIR /app

# Копіюємо тільки package.json для встановлення prod-залежностей
COPY package*.json ./

# Встановлюємо ТІЛЬКИ dependencies (без devDependencies, щоб зменшити розмір)
RUN npm install --only=production

# Копіюємо зібраний код з попереднього етапу (builder)
COPY --from=builder /app/dist ./dist

# Копіюємо .env (якщо він не передається через docker-compose)
# COPY .env .env 

# Відкриваємо порт
EXPOSE 4000

# Запускаємо додаток
CMD ["node", "dist/main"]