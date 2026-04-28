@echo off
echo Building Peer Review Backend...
echo.

REM Check if Maven is available
where mvn >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Maven not found in PATH. Please install Maven or use your IDE to build the project.
    echo.
    echo Alternative: Use your IDE's built-in Maven support to:
    echo 1. Right-click on pom.xml
    echo 2. Select "Reload Maven Project" or "Refresh"
    echo 3. Then run the main class: com.peerreview.PeerReviewApplication
    pause
    exit /b 1
)

echo Cleaning project...
mvn clean

echo Compiling and packaging...
mvn compile

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✓ Build successful!
    echo.
    echo To run the application:
    echo mvn spring-boot:run
    echo.
    echo Or run the main class: com.peerreview.PeerReviewApplication
) else (
    echo.
    echo ✗ Build failed! Check the error messages above.
)

pause