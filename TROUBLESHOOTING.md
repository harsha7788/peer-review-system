# Peer Review Platform - Troubleshooting Guide

## ✅ FIXED: All Application Errors

### Problems Fixed:
1. ❌ **JwtAuthenticationFilter Error**: "The blank final field jwtUtil may not have been initialized"
2. ❌ **AnalyticsController Error**: "The blank final field analyticsService may not have been initialized" 
3. ❌ **Logging Errors**: "log cannot be resolved" in multiple classes
4. ❌ **JWT WeakKeyException**: "The specified key byte array is 88 bits which is not secure enough"
5. ❌ **All Lombok @RequiredArgsConstructor compilation issues**
6. ❌ **Hibernate deprecation warnings**

### Latest Fix: JWT Security Configuration

#### Problem:
```
io.jsonwebtoken.security.WeakKeyException: The specified key byte array is 88 bits 
which is not secure enough for any JWT HMAC-SHA algorithm. The JWT JWA Specification 
(RFC 7518, Section 3.2) states that keys used with HMAC-SHA algorithms MUST have a 
size >= 256 bits.
```

#### Solution:
1. **Updated application.properties** with secure JWT configuration:
```properties
# JWT Configuration  
jwt.secret=myVerySecureSecretKeyThatIsAtLeast256BitsLongForHMACAlgorithms12345678901234567890
jwt.expiration=86400000
```

2. **Enhanced JwtUtil.java** with:
   - Secure key validation (minimum 256 bits)
   - Proper UTF-8 encoding
   - Better error handling
   - Security documentation

3. **Improved application.properties**:
   - Removed deprecated Hibernate dialect warning
   - Disabled JPA open-in-view
   - Added logging configuration

### Files Fixed (Complete List):

#### Security Classes:
- ✅ **JwtAuthenticationFilter.java** - Added explicit constructor for JwtUtil
- ✅ **SecurityConfig.java** - Added explicit constructor for JwtAuthenticationFilter

#### Controller Classes:
- ✅ **AnalyticsController.java** - Fixed constructor + logging
- ✅ **AuthController.java** - Already had explicit constructor
- ✅ **AssignmentController.java** - Fixed constructor
- ✅ **CommentController.java** - Fixed constructor
- ✅ **ReviewController.java** - Fixed constructor
- ✅ **ReviewAssignmentController.java** - Fixed constructor
- ✅ **SubmissionController.java** - Fixed constructor
- ✅ **UserController.java** - Fixed constructor + logging

#### Service Classes:
- ✅ **AnalyticsService.java** - Fixed constructor + logging
- ✅ **AssignmentService.java** - Fixed constructor
- ✅ **AuthService.java** - Fixed constructor
- ✅ **CommentService.java** - Fixed constructor
- ✅ **DataInitializationService.java** - Fixed constructor + logging
- ✅ **PeerReviewAssignmentService.java** - Fixed constructor
- ✅ **ReviewService.java** - Fixed constructor + logging
- ✅ **SubmissionService.java** - Fixed constructor
- ✅ **UserService.java** - Fixed constructor

### Key Changes Made:

#### Before (Lombok):
```java
@RequiredArgsConstructor
@Slf4j
public class ExampleController {
    private final ExampleService exampleService;
}
```

#### After (Explicit):
```java
public class ExampleController {
    private static final Logger log = LoggerFactory.getLogger(ExampleController.class);
    private final ExampleService exampleService;
    
    public ExampleController(ExampleService exampleService) {
        this.exampleService = exampleService;
    }
}
```

### How to Run the Project:

#### Option 1: Using IDE (Recommended)
1. **Import Project**: Open your IDE and import the Maven project
2. **Reload Maven**: Right-click on `pom.xml` → "Reload Maven Project" or "Refresh"
3. **Start MySQL**: Ensure MySQL is running on localhost:3306
4. **Run Application**: Navigate to `PeerReviewApplication.java` → Right-click → "Run"

#### Option 2: Using Command Line (if Maven is installed)
1. Open Command Prompt in the backend directory
2. Run: `build.bat` (to compile)
3. Run: `run.bat` (to start the application)

#### Option 3: Manual Maven Commands
```bash
mvn clean compile
mvn spring-boot:run
```

### Database Configuration:
- **Host**: localhost:3306
- **Database**: peer_review_db (created automatically)
- **Username**: root
- **Password**: NewPassword123

### Verification:
- Server starts on: http://localhost:8080
- Test endpoint: http://localhost:8080/api/auth/login

### If Issues Persist:
1. **Clean IDE Cache**: File → Invalidate Caches and Restart
2. **Reimport Project**: Delete .idea folder and reimport
3. **Check Java Version**: Ensure Java 17 is being used
4. **Verify MySQL**: Ensure MySQL service is running

### Project Structure:
```
peer-review-backend/
├── src/main/java/com/peerreview/
│   ├── config/ApplicationConfig.java (NEW)
│   ├── security/SecurityConfig.java (UPDATED)
│   ├── PeerReviewApplication.java
│   └── ...
├── pom.xml (UPDATED)
├── build.bat (NEW)
└── run.bat (NEW)
```