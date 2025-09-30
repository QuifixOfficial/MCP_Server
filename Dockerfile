# Multi-stage build for MCP server with JDK for Java tool

# ---- Builder ----
FROM node:22-bookworm-slim AS builder

# Install JDK for compile-time validation (also useful for tests)
RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jdk-headless \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json* .npmrc* ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY README.md ./

RUN npm run build

# ---- Runtime ----
FROM node:22-bookworm-slim AS runtime

# Install JDK for java_interpreter tool
RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jdk-headless \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Only production deps
COPY package.json package-lock.json* .npmrc* ./
RUN npm ci --omit=dev

# Copy built files
COPY --from=builder /app/dist ./dist

ENV NODE_ENV=production
# Default command runs stdio server for MCP communication
CMD ["node", "dist/index.js"]
