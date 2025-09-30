@echo off
REM Script to run the MCP server for OpenWebUI integration via mcpo
cd /d "%~dp0"
node dist/index.js
