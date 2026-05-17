import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../../store/slices/authSlice';
import { fetchAnnouncements } from '../../../store/slices/announcementSlice';
import { FiLogOut, FiUser, FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../../../context/ThemeContext';
import NotificationsBell from '../../common/NotificationsBell';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchAnnouncements());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className={styles.navbar}>
      <Link to="/dashboard" className={styles.logo}>
        <div className={styles.logoIcon}>TS</div>
        <span className={styles.logoText}>TeachSphere</span>
      </Link>
      
      <div className={styles.actions}>
        <button className={styles.iconBtn} onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
        
        <NotificationsBell />
        
        <Link to="/profile" className={styles.iconBtn}>
          <FiUser size={18} />
        </Link>
        
        <button onClick={handleLogout} className={styles.iconBtn}>
          <FiLogOut size={18} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;