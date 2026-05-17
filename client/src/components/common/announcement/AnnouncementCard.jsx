import React from 'react';
import { FiAlertCircle, FiInfo, FiBell } from 'react-icons/fi';
import styles from './AnnouncementCard.module.css';

const icons = {
  urgent: <FiAlertCircle size={20} />,
  important: <FiBell size={20} />,
  normal: <FiInfo size={20} />
};

const AnnouncementCard = ({ announcement }) => {
  const priority = announcement.priority || 'normal';
  const cardClass = `${styles.card} ${styles[priority] || styles.normal}`;

  return (
    <div className={cardClass}>
      <div className={styles.header}>
        <span className={styles.icon}>{icons[priority] || icons.normal}</span>
        <span className={styles.priority}>{priority}</span>
      </div>
      <h4 className={`${styles.title} text-title-medium`}>{announcement.title}</h4>
      <p className={`${styles.message} text-body-medium`}>{announcement.message}</p>
      <small className={`${styles.meta} text-label-medium`}>
        {announcement.author?.name} · {new Date(announcement.createdAt).toLocaleDateString()}
      </small>
    </div>
  );
};

export default AnnouncementCard;
