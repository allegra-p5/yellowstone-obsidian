# Stage 1: Build React client
FROM node:20-slim AS client-build
WORKDIR /build
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Production server
FROM node:20-slim
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ ./
COPY --from=client-build /build/dist ./client/dist
EXPOSE 3000
CMD ["node", "src/index.js"]
