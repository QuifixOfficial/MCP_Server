@echo off
REM Start mcpo with MCP Math Server
cd /d "%~dp0"
"C:\Users\Andrei\AppData\Roaming\Python\Python313\Scripts\mcpo.exe" --port 8000 -- node dist/index.js
