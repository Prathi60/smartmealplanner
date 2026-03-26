# 🎯 Smart Meal Planner - Trainer/Client System Implementation Guide

## ✅ What Has Been Implemented

### Phase 1: Auth Service Enhancement ✅
- Added `role` field to users (client/trainer)
- Added `/register` endpoint for new user registration
- JWT tokens now include `role` claim
- Pre-configured demo users:
  - **Trainer**: admin / admin123
  - **Trainer**: trainer1 / trainer123
  - **Client**: user1 / password1
  - **Client**: client1 / client123

### Phase 2: Planner Service Enhancement ✅
- Added in-memory storage for trainer plans
- 7 new endpoints implemented:
  1. `POST /plan/create` - Trainer creates plan
  2. `GET /trainer/plans` - Get trainer's plans
  3. `GET /plans/public` - Browse public plans
  4. `POST /plan/assign` - Assign plan to client
  5. `GET /client/plans/assigned` - Get assigned plans
  6. `POST /plan/activate` - Set active plan
  7. `GET /plan/active` - Get active plan

### Phase 3: API Gateway ✅
- Added registration endpoint proxy
- Role-based access control middleware
- All 7 new endpoints routed with proper authorization
- User role passed in headers to downstream services

### Phase 4: Frontend ✅
- **Registration System**: New users can sign up as Client or Trainer
- **Trainer Dashboard**:
  - Create meal plans (select meals, name, description, public/private toggle)
  - Assign plans to clients from user list
  - View all created plans
  - Mark plans as public for client browsing

- **Client Dashboard**:
  - View plans assigned by trainers
  - Browse public trainer plans library
  - Generate custom meal plans (original feature)
  - Save generated plans to history
  - Set any plan as active (highlighted on dashboard)
  - View active plan at top of dashboard

---

## 🚀 How to Run

### Option 1: Docker Compose (Recommended)
```bash
cd /c/Users/Prateeksha/Desktop/smart-meal
docker-compose up --build
```
Services will start:
- Frontend: http://localhost:5173
- API Gateway: http://localhost:3000
- Auth Service: http://localhost:3001
- Meal Service: http://localhost:3002
- Planner Service: http://localhost:3003

### Option 2: Individual Services
```bash
# Terminal 1 - Auth Service
cd services/auth-service
npm install
npm start

# Terminal 2 - Meal Service
cd services/meal-service
npm install
npm start

# Terminal 3 - Planner Service
cd services/planner-service
npm install
npm start

# Terminal 4 - API Gateway
cd services/api-gateway
npm install
npm start

# Terminal 5 - Frontend
cd frontend
npm install
npm run dev
```

---

## 🧪 Testing Guide

### Test 1: User Registration
1. Open http://localhost:5173
2. Click "Create New Account"
3. Enter:
   - Username: `testtrainer`
   - Password: `test123`
   - Role: `Gym Trainer`
4. Click Register
5. ✅ Should auto-login with trainer dashboard

### Test 2: Trainer Creates & Assigns Plan
1. Login as `admin` / `admin123` (trainer)
2. Click "+ Create New Plan"
3. Fill form:
   - Name: "High Protein Diet"
   - Description: "Perfect for muscle building"
   - Public: Check the box
   - Select meals for breakfast, lunch, dinner
4. Click "Create Plan ✅"
5. ✅ Plan appears in "My Meal Plans" section

#### Assign Plan to Client
1. Click "+ Assign Plan to Client"
2. Select:
   - Plan: "High Protein Diet"
   - Client: "user1"
3. Click "Assign Plan ✅"
4. ✅ Success message appears

### Test 3: Client Receives Assigned Plan
1. Logout (if logged in as trainer)
2. Login as `user1` / `password1` (client)
3. Check "📋 Plans Assigned by Trainers" section
4. ✅ "High Protein Diet" appears with trainer name "admin"
5. Click "Set as Active"
6. ✅ Plan appears in "🎯 Your Active Plan" section at top

### Test 4: Client Browses Public Plans
1. Scroll to "🌐 Trainer Plans Library" section
2. ✅ "High Protein Diet" appears here too (because it was marked public)
3. Click "Activate This Plan"
4. ✅ Success message, plan updates in active section

### Test 5: Client Generates Own Plan
1. Scroll to "Plan Preferences" section
2. Set preferences:
   - Diet: Vegetarian
   - Calorie Target: 2000
   - Max Per Meal: 700
3. Click "Generate Smart Plan ⚡"
4. ✅ Plan generates with meals matching filters
5. Click "Save This Plan 💾"
6. ✅ Plan appears in "📚 My Generated Plan History"
7. Can be set as active like assigned plans

### Test 6: Trainer Multiple Plans
1. Login as `trainer1` / `trainer123`
2. Create 2-3 different plans (some public, some private)
3. View in "My Meal Plans" section
4. ✅ Only public ones should appear in client's library

### Test 7: Role-Based Access Control
1. Login as trainer
2. Try accessing `/api/client/plans/assigned` directly
3. ✅ Should fail with 403 (requires client role)
4. Login as client
5. Try accessing `/api/plan/create` directly
6. ✅ Should fail with 403 (requires trainer role)

---

## 📊 Data Flow Architecture

### Trainer → Client Plan Assignment Flow
```
Trainer Login
    ↓
[Trainer Dashboard]
    ↓
Create Plan → POST /plan/create → Planner Service
    ↓
[Store in trainerPlans Map]
    ↓
View Plans → GET /trainer/plans ← [Fetch from trainerPlans]
    ↓
Select Plan & Client
    ↓
POST /plan/assign → [Add to planAssignments[clientId]]
    ↓
Client Login
    ↓
[Client Dashboard]
    ↓
GET /client/plans/assigned → [Fetch from planAssignments]
    ↓
Display in "Plans Assigned by Trainers" section
    ↓
Click "Set as Active"
    ↓
POST /plan/activate → [Store in activePlans[userId]]
    ↓
GET /plan/active → [Display in 🎯 Active Plan section]
```

### Public Plan Browsing Flow
```
Trainer Creates Plan with isPublic: true
    ↓
GET /plans/public → [Filter plans with isPublic=true]
    ↓
Client sees in "🌐 Trainer Plans Library" section
    ↓
Can activate without being assigned
```

---

## 🔐 Security Features

✅ **Role-Based Access Control**
- Trainer endpoints require `role: 'trainer'`
- Client endpoints require `role: 'client'`
- Checked at API Gateway level

✅ **JWT Authentication**
- All protected endpoints require valid JWT
- Token includes user id, username, and role
- 1-hour expiration

✅ **Rate Limiting**
- Login endpoint: 15 requests per 15 minutes
- General endpoint: 200 requests per 15 minutes

✅ **CORS & Security Headers**
- Helmet.js for security headers
- CORS enabled for frontend

---

## 📝 API Endpoints Summary

### Authentication
- `POST /api/login` - Login (public)
- `POST /api/register` - Register (public)

### Meals (Client)
- `GET /api/meals` - Get available meals (auth required)

### Plan Generation (Client)
- `GET /api/plan` - Generate plan from preferences (auth required)
- `POST /api/plan/save` - Save generated plan (auth required)
- `GET /api/plan/history` - Get plan history (auth required)

### Trainer Plans
- `POST /api/plan/create` - Create plan (trainer only)
- `GET /api/trainer/plans` - Get own plans (trainer only)
- `GET /api/plans/public` - Browse public plans (auth required)
- `POST /api/plan/assign` - Assign to client (trainer only)

### Client Plan Management
- `GET /api/client/plans/assigned` - Get assigned plans (client only)
- `POST /api/plan/activate` - Set active plan (auth required)
- `GET /api/plan/active` - Get active plan (auth required)

---

## 🎨 Frontend Features

### Login/Registration Page
- Clean gradient UI
- Toggle between login and registration
- Role selection dropdown (Client/Trainer)
- Demo credentials displayed
- Error messages with validation

### Trainer Dashboard
- Header with role badge
- Two-panel layout:
  - Left: Create Plan form
  - Right: Assign Plan form
- List of created plans with details
- Public/Private badge on each plan

### Client Dashboard
- Header with role badge
- **🎯 Active Plan Section** (highlighted, shows current plan)
- **📋 Assigned Plans** (from trainers)
- **🌐 Public Plans Library** (browse trainer plans)
- Available Meals grid
- Plan Preferences form
- Generate & Save buttons
- 📚 Generated Plan History

### Plan Activation
- One-click activation from any plan source
- Updates active plan immediately
- Reflected across dashboard
- Success confirmation message

---

## 💬 Usage Scenarios

### Scenario 1: Gym Trainer Creates Custom Plan for Client
1. Gym trainer (admin) logs in
2. Creates "Post-Workout Recovery" plan with high-protein meals
3. Marks as public
4. Assigns to specific client (user1)
5. Client (user1) logs in, sees plan in assigned section
6. Activates it as their current plan
7. Meal plan is displayed prominently at top of dashboard

### Scenario 2: New Client Signs Up & Browses Plans
1. New user registers as Client
2. Logs in to see no assigned plans yet
3. BrowsesTrainer Plans Library
4. Sees plans created by admin and trainer1
5. Activates "Balanced Diet" plan from trainer1
6. Uses it as guidance while generating own custom plans

### Scenario 3: Client Balances Assigned & Custom Plans
1. Client has both assigned plans from trainer and self-generated plans
2. Assigned plans from experts, custom plans for experimentation
3. Can switch between them with one click
4. History shows all generated plans with timestamps
5. Can also activate public plans without assignment

---

## 🔧 Technical Implementation Details

### Storage (In-Memory)
```javascript
// Auth Service
users = [{ id, username, password, role }]

// Planner Service
trainerPlans: Map<trainerId, Plan[]>
planAssignments: Map<clientId, planId[]>
activePlans: Map<userId, planId>
planHistoryByUser: Map<username, Plan[]>
```

### Token Structure
```json
{
  "id": 1,
  "username": "admin",
  "role": "trainer",
  "iat": 1234567890,
  "exp": 1234571490
}
```

### Headers Passed Between Services
```
x-user-id: <user_id>
x-username: <username>
x-user-role: <role>
```

---

## 🎯 Next Steps (Future Enhancements)

1. **Database Integration**
   - Replace in-memory storage with MongoDB/PostgreSQL
   - Persistent data across restarts

2. **User Management**
   - Add `/api/users` endpoint to list all users
   - Trainer can search/filter clients
   - Client can request trainer (relationship management)

3. **Plan Templates**
   - Pre-built meal plan templates
   - Trainers can customize templates
   - Quick plan creation

4. **Notifications**
   - Notif when plan is assigned
   - Reminders for meal times
   - Progress tracking

5. **Analytics**
   - Trainer dashboard with client stats
   - Plan popularity metrics
   - Client adherence tracking

6. **Feedback System**
   - Clients rate assigned plans
   - Trainers adjust based on feedback
   - Review system

---

## ✨ Key Features Summary

| Feature | Trainer | Client |
|---------|---------|--------|
| Create Plans | ✅ | ❌ |
| Assign to Clients | ✅ | ❌ |
| Manage Clients | ✅ | ❌ |
| View Assigned Plans | ❌ | ✅ |
| Browse Public Plans | ❌ | ✅ |
| Generate Custom Plans | ❌ | ✅ |
| Set Active Plan | ❌ | ✅ |
| Save Plan History | ❌ | ✅ |
| Mark Plans Public | ✅ | ❌ |

---

## 🐛 Troubleshooting

**"Plan not accessible to you"**
- Verify plan exists
- Check if you have permission (assigned or public)

**"Role must be client or trainer"**
- During registration, select valid role

**"Too many login attempts"**
- Wait 15 minutes before trying again
- Or use different username

**Frontend not loading**
- Check all 4 backend services are running
- Verify ports 3000-3003 are not blocked

**Login works but no data loads**
- Check JWT token in browser localStorage
- Verify token hasn't expired (1 hour)
- Check browser console for CORS errors

---

## 📚 File Structure Reference

```
smart-meal/
├── services/
│   ├── auth-service/
│   │   └── src/server.js          ← Added registration endpoint, role in JWT
│   ├── meal-service/
│   │   └── src/server.js          (unchanged)
│   ├── planner-service/
│   │   └── src/server.js          ← Added 7 new endpoints, plan storage
│   └── api-gateway/
│       └── src/server.js          ← Added role validation, new routes
├── frontend/
│   └── src/App.jsx                ← Complete rewrite with trainer/client UI
└── docker-compose.yml             (unchanged)
```

---

## ✅ Implementation Checklist

- [x] Auth service registration endpoint
- [x] Role field in JWT tokens
- [x] Planner service plan creation
- [x] Plan assignment logic
- [x] Public plan browsing
- [x] Active plan management
- [x] API Gateway routing
- [x] Role-based access control
- [x] Trainer dashboard UI
- [x] Client dashboard UI
- [x] Plan activation UI
- [x] Registration form
- [x] Error handling & messages
- [x] Loading states & spinners
- [x] Responsive design

---

**Happy meal planning! 🍽️**
