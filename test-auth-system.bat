@echo off
echo ========================================
echo Authentication System Test
echo ========================================
echo.

echo Step 1: Test User Registration
echo ========================================
echo Creating a test admin user...
echo.

curl -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test Admin\",\"email\":\"admin@test.com\",\"password\":\"password123\"}" ^
  -w "\nHTTP Status: %%{http_code}\n"

echo.
echo.
echo Step 2: Test User Login
echo ========================================
echo Logging in with the created user...
echo.

curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@test.com\",\"password\":\"password123\"}" ^
  -w "\nHTTP Status: %%{http_code}\n"

echo.
echo.
echo Step 3: Test Assignment Creation
echo ========================================
echo Copy the token from the login response above and replace TOKEN_HERE:
echo.
echo curl -X POST http://localhost:8080/api/assignments ^
echo   -H "Content-Type: application/json" ^
echo   -H "Authorization: Bearer TOKEN_HERE" ^
echo   -d "{\"title\":\"Test Assignment\",\"description\":\"Test Description\",\"deadline\":\"2024-12-31T23:59:00.000Z\"}" ^
echo   -w "\nHTTP Status: %%{http_code}\n"

echo.
echo.
echo Expected Results:
echo ========================================
echo 1. Registration should return 200 with user data and JWT token
echo 2. Login should return 200 with user data and JWT token
echo 3. Assignment creation should return 200 with assignment data
echo.
echo If you get 403 errors, check:
echo - JWT token is properly included in Authorization header
echo - User role is ADMIN (should be default)
echo - Backend security config allows authenticated users
echo.

pause