# Use the same Node.js version as your development
FROM node:18-slim

# Install Java for the java_interpreter tool
RUN apt-get update && \
    apt-get install -y openjdk-17-jdk-headless && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /opt/mcp-server

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy the built application
COPY dist ./dist

# Set environment
ENV NODE_ENV=production

# Default command
CMD ["node", "dist/index.js"]
