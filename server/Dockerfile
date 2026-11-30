FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY migrations ./migrations
COPY docs ./docs

EXPOSE 5000

CMD ["sh", "-c", "node src/db/migrate.js && node src/server.js"]
