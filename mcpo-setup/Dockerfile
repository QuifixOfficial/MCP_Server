FROM masterno12/webui-mcpo:latest

# Install Node.js and Java
RUN apt-get update && \
    apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs openjdk-17-jdk-headless && \
    rm -rf /var/lib/apt/lists/*

# Copy MCP server files
COPY mcp-server /opt/mcp-server

# Install Node.js dependencies
WORKDIR /opt/mcp-server
RUN npm install --omit=dev

# Reset working directory
WORKDIR /

# Use the original entrypoint
CMD ["/start.sh"]
