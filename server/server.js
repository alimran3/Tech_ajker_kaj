const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Make io accessible to routes
app.set('io', io);

// Socket.io Logic
require('./socket/socketHandler')(io);

// Middleware for uploads
app.use('/api/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/user'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/sections', require('./routes/section'));
app.use('/api/content', require('./routes/content'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/quizzes', require('./routes/quiz'));
app.use('/api/announcements', require('./routes/announcement'));
app.use('/api/messages', require('./routes/message'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/wellbeing', require('./routes/wellbeing'));
app.use('/api/mentor', require('./routes/mentor'));
app.use('/api/gamification', require('./routes/gamification'));
app.use('/api/forum', require('./routes/forum'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/admin', require('./routes/admin'));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`TeachSphere running on port ${PORT}`));