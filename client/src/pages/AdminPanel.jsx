import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { FiUsers, FiBook, FiCheckCircle, FiActivity, FiSettings, FiShield, FiAlertTriangle } from 'react-icons/fi';
import api from '../utils/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import styles from './AdminPanel.module.css';

const AdminPanel = () => {
  const [teachers, setTeachers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');
  const { token } = useSelector(state => state.auth);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, teachersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/teachers/unverified')
      ]);
      setStats(statsRes.data);
      setTeachers(teachersRes.data);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const verifyTeacher = async (id) => {
    try {
      await api.put(`/admin/verify-teacher/${id}`, { verify: true });
      setTeachers(prev => prev.filter(t => t._id !== id));
      // Refresh stats
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      alert('Failed to verify teacher');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className="text-headline-medium"><FiShield /> Admin Control Center</h1>
        <p className="text-body-large">Manage users, verify teachers, and monitor platform activity.</p>
      </div>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'stats' ? styles.active : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          <FiActivity /> Statistics
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'verification' ? styles.active : ''}`}
          onClick={() => setActiveTab('verification')}
        >
          <FiCheckCircle /> Verification ({teachers.length})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'settings' ? styles.active : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <FiSettings /> Settings
        </button>
      </div>

      {activeTab === 'stats' && stats && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FiUsers />
            </div>
            <div className={styles.statInfo}>
              <h3 className="text-display-small">{stats.users?.total || 0}</h3>
              <p className="text-title-large text-secondary">Total Users</p>
              <small className="text-caption text-muted">{stats.users?.activeToday || 0} active today</small>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FiUsers />
            </div>
            <div className={styles.statInfo}>
              <h3 className="text-display-small">{stats.users?.teachers?.total || 0}</h3>
              <p className="text-title-large text-secondary">Teachers</p>
              <small className="text-caption text-muted">{stats.users?.teachers?.unverified || 0} pending verification</small>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FiBook />
            </div>
            <div className={styles.statInfo}>
              <h3 className="text-display-small">{stats.content?.sections || 0}</h3>
              <p className="text-title-large text-secondary">Active Sections</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FiCheckCircle />
            </div>
            <div className={styles.statInfo}>
              <h3 className="text-display-small">{stats.content?.quizzes || 0}</h3>
              <p className="text-title-large text-secondary">Total Quizzes</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'verification' && (
        <div className={styles.verificationList}>
          <h3 className="text-title-large">Pending Teacher Verifications</h3>
          {teachers.length === 0 ? (
            <div className={styles.emptyState}>
              <FiCheckCircle size={48} />
              <p className="text-body-large">No pending verification requests</p>
            </div>
          ) : (
            teachers.map(t => (
              <div key={t._id} className={styles.teacherRow}>
                <div className={styles.teacherInfo}>
                  <strong className="text-title-large">{t.name}</strong>
                  <span className="text-body-medium">{t.email}</span>
                  <small className="text-caption text-muted">{t.department} | {t.designation}</small>
                </div>
                <div className={styles.actions}>
                  <button className="btn primary" onClick={() => verifyTeacher(t._id)}>
                    Verify Account
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className={styles.placeholderCard}>
          <FiAlertTriangle size={48} color="orange" />
          <h3 className="text-title-large">System Settings</h3>
          <p className="text-body-large">Global configuration for gamification, registration, and module availability.</p>
          <button className="btn primary" disabled>Configure (Coming Soon)</button>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;