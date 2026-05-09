# Dockerfile for bitis-hunter backend
FROM node:20-slim

WORKDIR /usr/src/app

# Install dependencies first for better cache
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source code
COPY . .

EXPOSE 3000
CMD ["node", "backend.js"]
