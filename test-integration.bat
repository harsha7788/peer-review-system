@echo off
echo ========================================
echo Frontend-Backend Integration Test
echo ========================================
echo.

echo Step 1: Testing Configuration
echo ========================================
echo Frontend API Base URL: http://localhost:8080/api
echo Backend Expected Port: 8080
echo Frontend Expected Port: 5173
echo.

echo Step 2: Backend Test (Manual)
echo ========================================
echo 1. Start your backend server on port 8080
echo 2. Test login endpoint:
echo.
echo curl -X POST http://localhost:8080/api/auth/login ^
echo   -H "Content-Type: application/json" ^
echo   -d "{\"email\":\"instructor@example.com\",\"password\":\"password123\"}"
echo.
echo 3. Copy the token from the response above
echo 4. Test assignment creation:
echo.
echo curl -X POST http://localhost:8080/api/assignments ^
echo   -H "Content-Type: application/json" ^
echo   -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
echo   -d "{\"title\":\"Test Assignment\",\"description\":\"Test Description\",\"deadline\":\"2024-12-31T23:59:00.000Z\"}"
echo.

echo Step 3: Frontend Integration Test
echo ========================================
echo 1. Start frontend: npm run dev
echo 2. Visit: http://localhost:5173
echo 3. Go to Login: http://localhost:5173/login
echo 4. Click "Login as Admin/Instructor"
echo 5. Go to Admin Dashboard: http://localhost:5173/admin
echo 6. Try creating an assignment
echo.

echo Step 4: Expected Behavior
echo ========================================
echo With Backend Running:
echo - API Status should show "Connected"
echo - Assignment creation should work via API
echo - Real assignments should load from backend
echo.
echo Without Backend Running:
echo - API Status should show "Offline (Demo Mode)"
echo - Assignment creation should work locally
echo - Demo assignments should be displayed
echo.

echo Step 5: Debugging Checklist
echo ========================================
echo Frontend Issues:
echo - Check browser console for errors
echo - Verify JWT token is being sent (Network tab)
echo - Check API base URL in constants/index.js
echo.
echo Backend Issues:
echo - Verify CORS configuration allows localhost:5173
echo - Check JWT token validation
echo - Ensure INSTRUCTOR role can create assignments
echo.
echo Integration Issues:
echo - Verify date format is ISO (YYYY-MM-DDTHH:mm:ss.sssZ)
echo - Check error messages are properly displayed
echo - Ensure proper HTTP status codes are returned
echo.

echo Step 6: Common Error Solutions
echo ========================================
echo "Network Error":
echo - Backend not running or wrong port
echo - CORS not configured properly
echo - Firewall blocking connection
echo.
echo "403 Forbidden":
echo - JWT token missing or invalid
echo - User role not INSTRUCTOR
echo - Backend security config issue
echo.
echo "400 Bad Request":
echo - Invalid date format (should be ISO)
echo - Missing required fields
echo - Validation errors
echo.
echo "401 Unauthorized":
echo - JWT token expired or invalid
echo - Authentication header not sent
echo - Backend JWT validation issue
echo.

echo ========================================
echo Ready to test! Follow the steps above.
echo ========================================
pause