import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { FiUser, FiLogOut } from 'react-icons/fi';
import NotificationsBell from '../NotificationsBell';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}><span style={{ color: 'var(--primary)' }}>TeachSphere</span></Link>
      <div className={styles.actions}>
        <NotificationsBell />
        <Link to="/profile" className={`${styles.iconBtn} neu-btn`}><FiUser size={20} /></Link>
        <button onClick={() => { dispatch(logout()); navigate('/login'); }} className={`${styles.iconBtn} neu-btn`}><FiLogOut size={20} /></button>
      </div>
    </nav>
  );
};

export default Navbar;