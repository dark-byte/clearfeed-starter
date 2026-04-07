FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev \
  && npm install sequelize-cli@^6.6.5 --no-save

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/.sequelizerc ./.sequelizerc
COPY --from=builder /app/src/sequelize ./src/sequelize

ENV NODE_ENV=production

EXPOSE 3000

CMD ["sh", "-c", "npx sequelize-cli db:migrate && node dist/main.js"]
