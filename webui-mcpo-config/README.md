# WebUI-MCPO Setup Instructions

## Quick Setup

1. **Copy the config files to your MCPO directory:**
   ```cmd
   copy webui-mcpo-config\config.json ..\MCPO\mcpo\config.json
   copy webui-mcpo-config\docker-compose.yml ..\MCPO\docker-compose.yml
   ```

2. **Start the services:**
   ```cmd
   cd ..\MCPO
   docker-compose up -d
   ```

3. **Access your tools:**
   - Math & Java Tools: `http://localhost:8000/math-java-tools`
   - API Docs: `http://localhost:8000/math-java-tools/docs`

## Alternative: Local Node.js Setup

If you prefer to run your MCP server locally instead of in Docker, use this config.json:

```json
{
  "mcpServers": {
    "math-java-tools": {
      "command": "node",
      "args": ["dist/index.js"],
      "cwd": "C:/Users/Andrei/Desktop/ChatGaG/MCP_Server"
    }
  }
}
```

Then just run the mcpo container:
```cmd
cd ..\MCPO
docker-compose up mcpo
```

## OpenWebUI Integration

In OpenWebUI, add this tool URL:
- **Tool URL**: `http://localhost:8000/math-java-tools`

## Available Tools

Your MCP server provides **both tools** in one endpoint:
- **calculator**: Math expressions (evaluate, simplify, derive, integrate, solve)
- **java_interpreter**: Run Java code

## Troubleshooting

- Make sure your MCP server builds successfully: `npm run build`
- Check container logs: `docker-compose logs mcpo`
- Verify the config: `docker exec webui-mcpo cat /opt/mcpo/config.json`
