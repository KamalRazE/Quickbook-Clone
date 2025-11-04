# quickbooks-clone/start.ps1
# -------------------------------------------------
# PowerShell script – starts MongoDB, Backend, Python, Frontend
# -------------------------------------------------

# 1. Start MongoDB (local install) – skip if you use Docker/Atlas
Write-Host "Starting MongoDB..." -ForegroundColor Green
Start-Process -FilePath "mongod" -ArgumentList "--dbpath", "$PSScriptRoot\data\db" -NoNewWindow

# Wait a moment for MongoDB to bind
Start-Sleep -Seconds 3

# 2. Backend (Node)
Write-Host "Starting Backend (port 5000)..." -ForegroundColor Green
$backend = Start-Process -FilePath "cmd" -ArgumentList "/c", "cd", "$PSScriptRoot\backend", "&&", "npm", "run", "dev" -PassThru

# 3. Python service
Write-Host "Starting Python PDF service (port 5001)..." -ForegroundColor Green
$python = Start-Process -FilePath "cmd" -ArgumentList "/c", "cd", "$PSScriptRoot\python-service", "&&", "python", "app.py" -PassThru

# 4. Frontend (Vite)
Write-Host "Starting Frontend (port 5173)..." -ForegroundColor Green
$frontend = Start-Process -FilePath "cmd" -ArgumentList "/c", "cd", "$PSScriptRoot\frontend", "&&", "npm", "run", "dev" -PassThru

Write-Host "`nAll services are running!" -ForegroundColor Cyan
Write-Host "   • MongoDB   → local (data\db)" -ForegroundColor Gray
Write-Host "   • Backend   → http://localhost:5000" -ForegroundColor Gray
Write-Host "   • Python    → http://localhost:5001" -ForegroundColor Gray
Write-Host "   • Frontend  → http://localhost:5173" -ForegroundColor Gray
Write-Host "`nPress Ctrl+C in any terminal to stop a service.`n"

# Keep the script alive until you press a key
Read-Host "Press ENTER to stop all services"
Write-Host "Shutting down..." -ForegroundColor Yellow

# Kill child processes
Stop-Process -Id $backend.Id -Force
Stop-Process -Id $python.Id -Force
Stop-Process -Id $frontend.Id -Force
# MongoDB will stop when the script ends (or run `mongod --shutdown` if needed)

uvicorn app:app --host 0.0.0.0 --port 5002