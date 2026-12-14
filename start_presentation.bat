@echo off
title LinguaMate AI - Presentation Launcher
echo ===================================================
echo   Starting LinguaMate AI for Presentation Demo
echo ===================================================
echo.

echo Starting Backend (FastAPI on http://localhost:8000)...
start "LinguaMate Backend (FastAPI)" cmd /k "cd backend && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

timeout /t 2 /nobreak >nul

echo Starting Frontend (Vite on http://localhost:5173)...
start "LinguaMate Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo   Both services are starting!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000/docs
echo ===================================================
timeout /t 3 /nobreak >nul
start http://localhost:5173
