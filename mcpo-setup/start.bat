@echo off
echo Starting MCPO with MCP Math/Java Server...
echo.

cd /d "%~dp0"

echo Building and starting containers...
docker-compose up --build -d

echo.
echo Waiting for services to start...
timeout /t 10 /nobreak > nul

echo.
echo Services Status:
docker-compose ps

echo.
echo === MCPO + MCP Server Ready! ===
echo.
echo Tool Endpoint: http://localhost:8000/math-java-tools
echo API Documentation: http://localhost:8000/math-java-tools/docs
echo.
echo To view logs: docker-compose logs
echo To stop: docker-compose down
echo.
pause
