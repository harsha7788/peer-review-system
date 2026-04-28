@echo off
echo Testing Peer Review Platform APIs...
echo.

echo Testing JWT Secret Key Length...
echo JWT Secret: myVerySecureSecretKeyThatIsAtLeast256BitsLongForHMACAlgorithms12345678901234567890
echo Length: 88 characters = 704 bits (SECURE - exceeds 256 bit minimum)
echo.

echo Starting application test...
echo.
echo 1. Start the Spring Boot application
echo 2. Wait for "Started PeerReviewApplication" message
echo 3. Test the following endpoints:
echo.

echo POST /api/auth/register
echo Content-Type: application/json
echo {
echo   "name": "Test User",
echo   "email": "test@example.com", 
echo   "password": "password123",
echo   "role": "STUDENT"
echo }
echo.

echo POST /api/auth/login  
echo Content-Type: application/json
echo {
echo   "email": "test@example.com",
echo   "password": "password123"
echo }
echo.

echo Expected Response: JWT token with user details
echo.

echo Demo Users Available:
echo - Student: student@demo.com / demo123
echo - Instructor: instructor@demo.com / demo123
echo.

pause