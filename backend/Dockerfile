FROM node:20-alpine

WORKDIR /app

# Install dependencies first (layer cache)
COPY package*.json ./
RUN npm ci --only=production

# Copy source (overridden by volume in dev)
COPY src/ ./src/

EXPOSE 3000

CMD ["node", "src/server.js"]
