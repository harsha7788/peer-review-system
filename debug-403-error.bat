@echo off
echo ========================================
echo 403 Forbidden Error Debugging Script
echo ========================================
echo.

echo Step 1: Test Backend Authentication Flow
echo ========================================
echo.

echo 1.1 Testing login endpoint:
curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"instructor@example.com\",\"password\":\"password123\"}" ^
  -w "\nHTTP Status: %%{http_code}\n" ^
  -s

echo.
echo.
echo 1.2 Copy the token from above and test assignment creation:
echo Replace TOKEN_HERE with the actual token from the login response
echo.
echo curl -X POST http://localhost:8080/api/assignments ^
echo   -H "Content-Type: application/json" ^
echo   -H "Authorization: Bearer TOKEN_HERE" ^
echo   -d "{\"title\":\"Debug Test Assignment\",\"description\":\"Testing 403 error\",\"deadline\":\"2024-12-31T23:59:00.000Z\"}" ^
echo   -w "\nHTTP Status: %%{http_code}\n" ^
echo   -v

echo.
echo Step 2: Check Backend Logs
echo ========================================
echo Look for these log messages in your backend console:
echo - "JWT Filter - Processing request: POST /api/assignments"
echo - "JWT Filter - Authorization header: Present"
echo - "JWT Filter - Username extracted: instructor@example.com"
echo - "JWT Filter - Role extracted: INSTRUCTOR"
echo - "JWT Filter - Authority created: ROLE_INSTRUCTOR"
echo - "Assignment Controller - User: instructor@example.com"
echo - "Assignment Controller - Authorities: [ROLE_INSTRUCTOR]"

echo.
echo Step 3: Frontend Debugging
echo ========================================
echo 1. Open browser developer tools (F12)
echo 2. Go to Console tab
echo 3. Login as instructor
echo 4. Go to Admin Dashboard
echo 5. Look for JWT debug logs:
echo    - "JWT Token Debug Info"
echo    - "AdminDashboard - User has INSTRUCTOR role: true"
echo 6. Try creating an assignment
echo 7. Check Network tab for the request headers

echo.
echo Step 4: Common Issues and Solutions
echo ========================================
echo.
echo Issue: "No JWT token found"
echo Solution: 
echo - Check if user is logged in
echo - Verify token is stored in localStorage
echo - Check userSession.get() returns valid data
echo.
echo Issue: "Token has expired"
echo Solution:
echo - Login again to get fresh token
echo - Check server time vs client time
echo.
echo Issue: "Role extracted: null"
echo Solution:
echo - Check if role is included in JWT token
echo - Verify AuthService.login() includes role in token
echo.
echo Issue: "Authority created: ROLE_null"
echo Solution:
echo - Fix role extraction in JWT token
echo - Ensure user has INSTRUCTOR role in database
echo.
echo Issue: "Access denied. INSTRUCTOR role required"
echo Solution:
echo - Verify user role in database is INSTRUCTOR
echo - Check JWT token contains correct role
echo - Ensure SecurityConfig allows INSTRUCTOR role

echo.
echo Step 5: Database Verification
echo ========================================
echo Connect to your MySQL database and run:
echo SELECT id, name, email, role FROM users WHERE email = 'instructor@example.com';
echo.
echo Expected result: role should be 'INSTRUCTOR'

echo.
pause