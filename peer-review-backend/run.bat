@echo off
echo Starting Peer Review Backend...
echo.

REM Check if Maven is available
where mvn >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Maven not found in PATH. Please use your IDE to run the application.
    echo.
    echo In your IDE:
    echo 1. Navigate to: src/main/java/com/peerreview/PeerReviewApplication.java
    echo 2. Right-click and select "Run" or "Debug"
    echo.
    echo IMPORTANT: Make sure to reload Maven dependencies first!
    echo - Right-click on pom.xml
    echo - Select "Reload Maven Project" or "Refresh"
    echo.
    echo Make sure MySQL is running on localhost:3306
    echo Database: peer_review_db
    echo Username: root
    echo Password: NewPassword123
    pause
    exit /b 1
)

echo Checking if project is compiled...
if not exist "target\classes" (
    echo Project not compiled. Running build first...
    call build.bat
    if %ERRORLEVEL% NEQ 0 (
        echo Build failed. Cannot start application.
        echo.
        echo FIXED ISSUES:
        echo - JwtAuthenticationFilter dependency injection
        echo - SecurityConfig constructor injection
        echo - UserService and AuthService constructors
        echo.
        echo If build still fails, try in your IDE:
        echo 1. Right-click pom.xml -> Reload Maven Project
        echo 2. Build -> Rebuild Project
        echo 3. Run PeerReviewApplication.java
        pause
        exit /b 1
    )
)

echo.
echo Starting Spring Boot application...
echo Server will be available at: http://localhost:8080
echo.
echo Make sure MySQL is running with the following configuration:
echo - Host: localhost:3306
echo - Database: peer_review_db (will be created automatically)
echo - Username: root
echo - Password: NewPassword123
echo.
echo RECENT FIXES APPLIED:
echo - Fixed JwtAuthenticationFilter dependency injection
echo - Replaced Lombok @RequiredArgsConstructor with explicit constructors
echo - All security components properly configured
echo.

mvn spring-boot:run