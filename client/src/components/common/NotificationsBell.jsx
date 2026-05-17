import React, { useState } from 'react';
import { FiBell, FiX, FiInfo, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import styles from './NotificationsBell.module.css';

const NotificationsBell = () => {
  const { items: announcements = [], loading } = useSelector(state => state.announcements);
  const [open, setOpen] = useState(false);
  const latest = announcements.slice(0, 5);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'info':
        return <FiInfo size={16} />;
      case 'success':
        return <FiCheckCircle size={16} />;
      case 'warning':
        return <FiAlertTriangle size={16} />;
      default:
        return <FiInfo size={16} />;
    }
  };

  return (
    <div className={styles.bellContainer}>
      <button className={styles.bellBtn} onClick={() => setOpen(!open)}>
        <FiBell size={20} />
        {latest.length > 0 && <span className={styles.badge}>{latest.length}</span>}
      </button>
      
      {open && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <h4>Notifications</h4>
            <button onClick={() => setOpen(false)} className={styles.closeBtn}>
              <FiX size={16} />
            </button>
          </div>
          <div className={styles.dropdownContent}>
            {loading ? (
              <p className={styles.empty}>Loading...</p>
            ) : latest.length === 0 ? (
              <p className={styles.empty}>No notifications</p>
            ) : (
              latest.map(a => (
                <div key={a._id} className={styles.item}>
                  <div className={styles.itemIcon}>
                    {getNotificationIcon(a.type || 'info')}
                  </div>
                  <div className={styles.itemContent}>
                    <strong>{a.title}</strong>
                    <p>{a.message?.slice(0, 80)}{a.message?.length > 80 ? '...' : ''}</p>
                    <small>{a.section?.name}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsBell;