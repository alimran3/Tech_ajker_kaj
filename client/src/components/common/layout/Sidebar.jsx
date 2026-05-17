import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiHome, FiAward, FiCalendar, FiMessageSquare, FiUsers,
  FiClipboard, FiBarChart2, FiShield, FiHeart, FiBookOpen,
  FiMessageCircle, FiUpload, FiEdit, FiGrid,
  FiSearch, FiUser, FiSettings
} from 'react-icons/fi';
import styles from './Sidebar.module.css';

const NavItem = ({ to, icon, label, end = false }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
  >
    <span className={styles.linkIcon}>{icon}</span>
    <span className={styles.linkLabel}>{label}</span>
  </NavLink>
);

const Sidebar = () => {
  const { user } = useSelector(state => state.auth);
  const isTeacher = user?.role === 'teacher';
  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        <NavItem to="/dashboard" icon={<FiHome />} label="Dashboard" end />
        <NavItem to="/profile" icon={<FiUser />} label="My Profile" />
        <NavItem to="/messages" icon={<FiMessageSquare />} label="Messages" />
        <NavItem to="/forum" icon={<FiMessageCircle />} label="Discussions" />
        <NavItem to="/wellbeing" icon={<FiHeart />} label="Wellbeing" />

        {isStudent && (
          <>
            <div className={styles.divider} />
            <span className={styles.sectionTitle}>Learning</span>
            <NavItem to="/section/all" icon={<FiBookOpen />} label="My Courses" />
            <NavItem to="/sections/browse" icon={<FiSearch />} label="Browse" />
            <NavItem to="/section/join" icon={<FiGrid />} label="Join by Code" />
            <NavItem to="/quiz/available" icon={<FiEdit />} label="Quizzes" />
            <NavItem to="/leaderboard" icon={<FiAward />} label="Leaderboard" />
            <NavItem to="/mentor-match" icon={<FiUsers />} label="Find Mentor" />
          </>
        )}

        {isTeacher && (
          <>
            <div className={styles.divider} />
            <span className={styles.sectionTitle}>Teaching</span>
            <NavItem to="/teacher/sections" icon={<FiClipboard />} label="My Sections" />
            <NavItem to="/sections/browse" icon={<FiSearch />} label="Browse Sections" />
            <NavItem to="/teacher/upload" icon={<FiUpload />} label="Upload Content" />
            <NavItem to="/teacher/create-quiz" icon={<FiEdit />} label="Create Quiz" />
            <NavItem to="/teacher/attendance" icon={<FiCalendar />} label="Attendance" />
            <NavItem to="/routine-maker" icon={<FiGrid />} label="Routine Maker" />
            <NavItem to="/teacher/feedback-analytics" icon={<FiBarChart2 />} label="Analytics" />
          </>
        )}

        {isAdmin && (
          <>
            <div className={styles.divider} />
            <span className={styles.sectionTitle}>Admin</span>
            <NavItem to="/admin" icon={<FiShield />} label="Admin Panel" />
          </>
        )}
      </nav>

      <div className={styles['drawer-footer']}>
        <NavItem to="/settings" icon={<FiSettings />} label="Settings" />
      </div>
    </aside>
  );
};

export default Sidebar;
