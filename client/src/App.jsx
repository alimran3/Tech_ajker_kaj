import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useSelector, useDispatch } from 'react-redux';
import { loadUser } from './store/slices/authSlice';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import TeacherProfile from './pages/TeacherProfile';
import SectionView from './pages/SectionView';
import QuizPage from './pages/QuizPage';
import Leaderboard from './pages/Leaderboard';
import Messages from './pages/Messages';
import MentorMatch from './pages/MentorMatch';
import TeacherUpload from './pages/TeacherUpload';
import TeacherSections from './pages/TeacherSections';
import AttendancePage from './pages/AttendancePage';
import CreateQuiz from './pages/CreateQuiz';
import FeedbackAnalytics from './pages/FeedbackAnalytics';
import AdminPanel from './pages/AdminPanel';
import AvailableQuizzes from './pages/AvailableQuizzes';
import BrowseSections from './pages/BrowseSections';
import MySections from './pages/MySections';
import JoinSection from './pages/JoinSection';
import PlaceholderRoutine from './components/common/PlaceholderRoutine';
import WellbeingResources from './pages/WellbeingResources';
import Forum from './pages/Forum';
import PrivateRoute from './components/common/PrivateRoute';
import Layout from './components/common/layout/Layout';

function AppContent() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(loadUser());
    }
  }, [token, user, dispatch]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/teacher/profile/:id" element={<TeacherProfile />} />
          <Route path="/sections/browse" element={<BrowseSections />} />
          <Route path="/section/all" element={<MySections />} />
          <Route path="/section/join" element={<JoinSection />} />
          <Route path="/section/:id" element={<SectionView />} />
          <Route path="/quiz/available" element={<AvailableQuizzes />} />
          <Route path="/quiz/:id" element={<QuizPage />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/mentor-match" element={<MentorMatch />} />
          <Route path="/teacher/sections" element={<TeacherSections />} />
          <Route path="/teacher/upload" element={<TeacherUpload />} />
          <Route path="/teacher/attendance" element={<AttendancePage />} />
          <Route path="/teacher/create-quiz" element={<CreateQuiz />} />
          <Route path="/teacher/feedback-analytics" element={<FeedbackAnalytics />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/routine-maker" element={<PlaceholderRoutine />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/wellbeing" element={<WellbeingResources />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <ToastContainer theme="dark" position="bottom-right" />
      <AppContent />
    </Router>
  );
}

export default App;
