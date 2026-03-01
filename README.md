# Smart Queue Management System

A full-stack queue management application with intelligent token handling, role-based access control, and abuse prevention mechanisms.

## 🎯 Key Features

### For Users
- 🎫 **Token Management** – Take tokens, cancel anytime, view position in queue
- ⏱️ **Dynamic Wait Estimation** – Real-time calculation of waiting time based on recent service durations
- 📊 **Queue Visibility** – See live queue status and everyone's tokens
- 🔐 **Secure Authentication** – JWT-based login with ration card verification

### For Admins
- 👑 **Queue Control** – Serve next token, complete service, view all tokens
- 📈 **Real-time Stats** – Total tokens, pending, serving, completed counts
- 🚫 **Abuse Prevention** – Automatic blacklisting after 3 no-shows
- 📋 **Full History** – Access complete token records for auditing

### System Intelligence
- ⏰ **Auto-Expiry** – Pending tokens older than 30 minutes auto-cancel
- 🚷 **No-Show Tracking** – Incremental counter per user; blacklist at 3 violations
- 🔒 **Concurrency Safety** – Pessimistic locking on token serving, atomic status updates
- 📱 **Token Sorting** – Latest tokens appear first in all views

---

## 📋 Project Stack

- **Backend**: Spring Boot 3.x, Spring Security (JWT), Spring Data JPA, MySQL
- **Frontend**: React 18, Vite, React Router, Context API, Tailwind/Custom CSS
- **Database**: MySQL 8.0+

---

## 🚀 Getting Started

### Prerequisites
- JDK 17+
- Node.js 16+
- MySQL 8.0+ (running on port 3306)
- Maven 3.8+

### Backend Setup

1. **Configure database** in `application.yaml`:
   ```yaml
   spring:
     datasource:
       url: jdbc:mysql://localhost:3306/smart_queue
       username: root
       password: your_password
   ```

2. **Build and run**:
   ```powershell
   cd smart-queue-backend
   mvn clean package
   java -jar target/smart-queue-0.0.1-SNAPSHOT.jar
   ```
   Backend runs on `http://localhost:8080`

### Frontend Setup

1. **Install and run**:
   ```bash
   cd smart-queue-frontend
   npm install
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`

---

## 📡 API Endpoints

### Authentication
- `POST /auth/register` – Create USER account (ration card required)
- `POST /auth/login` – Get JWT token

### User Endpoints (requires ROLE_USER)
- `POST /user/tokens` – Take a new token
- `GET /user/tokens` – List your tokens (sorted newest first)
- `GET /user/tokens/queue` – View all pending tokens
- `GET /user/queue-status` – Get your position & estimated wait time
- `PUT /user/tokens/{tokenId}/cancel` – Cancel a pending token

### Admin Endpoints (requires ROLE_ADMIN)
- `GET /admin/tokens` – List all tokens (newest first)
- `GET /admin/tokens/queue` – View pending tokens only
- `POST /admin/tokens/serve-next` – Move oldest pending to SERVING
- `PUT /admin/tokens/{tokenId}/complete` – Mark token as COMPLETED

---

## 🔄 Token Lifecycle

```
┌──────────────┐
│  PENDING     │  User just took token; waiting in queue
└──────┬───────┘
       │
       ├─→ [Auto-expire after 30 min] → CANCELLED
       │
       ├─→ [User cancels] → CANCELLED
       │
       └─→ [Admin serves] → SERVING
              │
              └─→ [Admin completes] → COMPLETED
```

---

## 🚫 No-Show System

**How it works:**
1. Pending token expires (30+ minutes) → marked CANCELLED
2. User's `noShowCount` incremented
3. After 3 no-shows → `isBlacklisted = true`
4. Blacklisted users cannot create new tokens

**Response to blacklisted user:**
```json
{
  "status": 403,
  "error": "Access Denied",
  "message": "Your account has been suspended due to 3 no-shows. Please contact support."
}
```

---

## ⏱️ Waiting Time Calculation

**Formula:** `waitTime = (position - 1) × avgServiceTime`

- **Position**: Count of PENDING tokens with lower token number + 1
- **Average Service Time**: Duration from SERVING to COMPLETED for last 20 tokens (defaults to 5 min)
- **Position = 1**: Wait time = 0 (you're next)
- **Position = 5**: Wait time ≈ 20 min (assuming 5 min per token)

---

## 🔐 Security

- ✅ JWT tokens in `Authorization: Bearer <token>` header
- ✅ BCrypt password encryption
- ✅ Role-based access control (ROLE_USER, ROLE_ADMIN)
- ✅ Unique ration card numbers (prevents duplicate accounts)
- ✅ Method-level security annotations
- ✅ CORS properly configured

---

## 🧪 Demo Credentials

After startup, use these to test:

**User Account:**
- Username: `john`
- Password: `password123`

**Admin Account:**
- Username: `admin`
- Password: `Admin@123`

---

## 📊 Database Schema Highlights

**users table:**
- `username` (UNIQUE)
- `password` (encrypted)
- `ration_card_number` (UNIQUE)
- `role` (USER or ADMIN)
- `no_show_count` (auto-incremented on token expiry)
- `is_blacklisted` (true after 3 no-shows)

**tokens table:**
- `token_number` (auto-incremented, UNIQUE)
- `status` (PENDING, SERVING, COMPLETED, CANCELLED)
- `user_id` (FK to users)
- `created_at` (timestamp for expiration tracking)
- `serving_started_at` (used for duration calculation)
- `completed_at` (for service analytics)
- `version` (optimistic locking)

---

## 🛠️ Scheduled Jobs

**Token Expiration Job** (`expireStaleTokens`)
- Runs every 60 seconds
- Finds PENDING tokens created > 30 minutes ago
- Auto-cancels them and increments user's no-show count
- Logs all expiry events

---

## 🎨 Frontend Features

- **Responsive Design** – Works on desktop and mobile
- **Real-time Updates** – Auto-refresh every 30 seconds
- **Toast Notifications** – Success/error feedback for all actions
- **Role-based Routing** – Users see `/user`, admins see `/admin`
- **Error Handling** – Graceful handling of API failures and validation errors
- **Loading States** – Spinners and disabled buttons during async operations

---

## 🚦 Error Handling

All errors return JSON with proper HTTP status codes:

| Status | Scenario |
|--------|----------|
| 400 | Validation error (bad input) |
| 401 | Unauthorized (invalid/missing JWT) |
| 403 | Forbidden (insufficient role) / Blacklisted user |
| 409 | Conflict (duplicate username/ration card) |
| 500 | Server error |

---

## 📝 Development Notes

- Backend uses **Lombok** to reduce boilerplate
- All services use `@Transactional` for data consistency
- Repository methods use Spring Data query derivation
- Frontend uses React hooks and context for state
- Axios interceptor handles token refresh and errors

---

## 🔮 Future Enhancements

- Add service counters (send user to Counter 3)
- Generate PDF receipts for completed tokens
- SMS/Email notifications for queue status
- Analytics dashboard for peak hours
- Rate limiting on token creation
- Refund/reschedule flow for cancelled tokens

---

## 📄 License

MIT License – Feel free to use and modify.

---

**Questions?** Check the code comments or open an issue. Happy queuing! 🎫