# TeachSphere - Comprehensive Teaching & Learning Platform

## Project Overview
A full-featured learning management system with beautiful glassmorphism UI design.

## Technology Stack
- **Frontend:** React 18 + Vite + Redux Toolkit
- **Backend:** Node.js + Express
- **Database:** MongoDB with Mongoose
- **Real-time:** Socket.io
- **Auth:** JWT

## User Roles

### 1. Admin (Platform Administrator)
- Verify teacher accounts
- Manage platform settings
- Monitor system analytics
- Handle user disputes

### 2. Teacher (Content Creator & Section Manager)
- Create and manage sections
- Upload course materials
- Create quizzes and assessments
- Track attendance
- View analytics
- Manage student enrollment

### 3. Student (Learner)
- Enroll in sections
- Access materials
- Take quizzes
- View personalized schedule
- Earn points and badges
- Request mentorship

## Core Modules

### Module 1: Authentication System
- JWT-based authentication
- Role-based access control
- Profile management
- Password reset

### Module 2: Section Management
- Create/edit/delete sections
- Student enrollment with approval
- Capacity management
- Waitlist system

### Module 3: Content Management (LMS)
- File uploads (PDF, PPT, Videos)
- Organize by weeks/modules
- Content access control
- Offline mode support

### Module 4: Quiz System
- Multiple question types (MCQ, True/False, Short, Essay)
- Auto-grading for objective questions
- Time limits, attempt limits
- Random question order

### Module 5: Attendance
- Mark attendance per session
- Hidden from students (privacy)
- Export capability

### Module 6: Analytics
- Content view tracking
- Student engagement
- Quiz performance
- Progress dashboards

### Module 7: Communication
- Announcements
- Section-wide messaging
- Private messages

### Module 8: Gamification
- Learning points system
- Achievement badges
- Leaderboard

### Module 9: Well-being Feedback
- Anonymous feedback
- Mood check-ins
- Aggregate visualizations

### Module 10: Mentor Match
- Student-teacher matching
- Request/respond system

## Design System

### Colors
- Background: #0D1117 (Deep Dark)
- Card: #1C2128
- Primary: #58A6FF (Electric Blue)
- Accent: #FF6B6B (Coral)
- Success: #3FB950 (Mint Green)
- Text: #F0F6FC
- Text Secondary: #8B949E

### Effects
- Glassmorphism: backdrop-filter blur
- Gradients: Primary to Accent
- Smooth transitions: cubic-bezier easing
- Hover animations

## Installation

### Prerequisites
- Node.js 18+
- MongoDB 6+

### Setup

```bash
# 1. Clone the project
git clone <repo>
cd teachsphere

# 2. Install dependencies
cd client && npm install
cd ../server && npm install

# 3. Configure environment
# Server (.env)
PORT=5000
MONGODB_URI=mongodb://localhost:27017/teachsphere
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:3000

# 4. Start MongoDB
mongod

# 5. Start servers
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

### Default Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

### Sections
- GET /api/sections
- POST /api/sections (teacher)
- POST /api/sections/:id/enroll (student)
- PUT /api/sections/:id/approve (teacher)

### Content
- GET /api/content/section/:id
- POST /api/content (teacher)

### Quizzes
- GET /api/quizzes/available
- POST /api/quizzes (teacher)
- POST /api/quizzes/:id/submit

### Announcements
- GET /api/announcements
- POST /api/announcements (teacher)

### Attendance
- POST /api/attendance (teacher)
- GET /api/attendance/:sectionId (teacher)

### Feedback
- POST /api/feedback
- GET /api/feedback/mood/:sectionId

### Gamification
- GET /api/gamification/leaderboard

### Mentor
- GET /api/mentor/suggestions
- POST /api/mentor/request

## Features Added

- Beautiful glassmorphism UI
- Responsive design
- Real-time notifications (Socket.io)
- Dark theme throughout
- Smooth animations
- Consistent design system

## Future Extensions

- Routine Maker module (linked externally)
- Video streaming
- PDF annotation
- PWA offline mode
- Video conferencing