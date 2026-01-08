FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

# Copy source files including .env (as requested)
COPY . .

CMD ["node", "index.js"]
