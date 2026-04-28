@echo off
echo Testing Assignment Creation API...
echo.

echo 1. First, login to get JWT token:
curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"instructor@example.com\",\"password\":\"password123\"}"

echo.
echo.
echo 2. Copy the token from above and replace TOKEN_HERE in the next command:
echo.
echo curl -X POST http://localhost:8080/api/assignments ^
echo   -H "Content-Type: application/json" ^
echo   -H "Authorization: Bearer TOKEN_HERE" ^
echo   -d "{\"title\":\"Test Assignment\",\"description\":\"Test Description\",\"deadline\":\"2024-12-31T23:59:00\"}"

pause