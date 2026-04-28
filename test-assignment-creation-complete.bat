@echo off
echo ========================================
echo Assignment Creation End-to-End Test
echo ========================================
echo.

echo Step 1: Testing Backend API directly...
echo.

echo 1.1 Login to get JWT token:
curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"instructor@example.com\",\"password\":\"password123\"}" ^
  -w "\nStatus: %%{http_code}\n"

echo.
echo.
echo 1.2 Test assignment creation (replace TOKEN_HERE with actual token from above):
echo.
echo curl -X POST http://localhost:8080/api/assignments ^
echo   -H "Content-Type: application/json" ^
echo   -H "Authorization: Bearer TOKEN_HERE" ^
echo   -d "{\"title\":\"Test Assignment\",\"description\":\"Test Description\",\"deadline\":\"2024-12-31T23:59:00.000Z\"}" ^
echo   -w "\nStatus: %%{http_code}\n"

echo.
echo.
echo Step 2: Frontend Testing Instructions:
echo ========================================
echo 1. Open browser and go to http://localhost:5173
echo 2. Login with instructor credentials:
echo    - Email: instructor@example.com
echo    - Password: password123
echo 3. Go to Admin Dashboard
echo 4. Click "New Assignment" button
echo 5. Fill in the form:
echo    - Title: Test Assignment
echo    - Description: Test Description  
echo    - Deadline: Select any future date/time
echo 6. Click "Create Assignment"
echo 7. Check browser console for detailed logs
echo 8. Verify success/error message appears

echo.
echo Step 3: Debugging Checklist:
echo ========================================
echo - Backend server running on port 8080? 
echo - Frontend server running on port 5173?
echo - User logged in with INSTRUCTOR role?
echo - JWT token present in localStorage?
echo - Network tab shows request with Authorization header?
echo - Backend logs show request received?
echo - Database connection working?

echo.
echo Step 4: Common Issues and Solutions:
echo ========================================
echo Issue: "Network error"
echo   - Check if backend is running
echo   - Verify CORS configuration
echo   - Check API base URL in constants
echo.
echo Issue: "401 Unauthorized" 
echo   - Verify JWT token is valid
echo   - Check user role is INSTRUCTOR
echo   - Ensure token is in Authorization header
echo.
echo Issue: "400 Bad Request"
echo   - Check deadline format (should be ISO string)
echo   - Verify all required fields are present
echo   - Check validation errors in response
echo.
echo Issue: "500 Internal Server Error"
echo   - Check backend logs for stack trace
echo   - Verify database connection
echo   - Check user exists in database

echo.
pause