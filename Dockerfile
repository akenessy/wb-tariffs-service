# Стадия для продакшн зависимостей
FROM node:22-bullseye AS deps-prod
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

# Стадия сборки
FROM deps-prod AS build
RUN npm install --include=dev
COPY .env ./
COPY . .
RUN npx tsc

# Финальная стадия для продакшна
FROM node:22-bullseye AS prod
WORKDIR /app

# Устанавливаем PostgreSQL client
RUN apt-get update && \
    apt-get install -y postgresql-client && \
    rm -rf /var/lib/apt/lists/*

# Копируем необходимые файлы и зависимости
COPY --from=build /app/package*.json . 
COPY --from=deps-prod /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

# Команда запуска
CMD ["sh", "-c", "\
    until pg_isready -h $POSTGRES_HOST -U $POSTGRES_USER; do echo waiting for db; sleep 2; done; \
    npx knex migrate:latest --knexfile ./src/knexfile.mts; \
    node dist/index.js \
    "]
