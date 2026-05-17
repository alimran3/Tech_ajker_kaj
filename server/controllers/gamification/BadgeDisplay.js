import React from 'react';
import styles from './BadgeDisplay.module.css';

const BadgeDisplay = ({ badges }) => (
  <div className={styles.container}>
    {badges && badges.length > 0 ? (
      badges.map(badge => (
        <div key={badge._id} className="glass-card" style={{ textAlign: 'center', padding: '10px' }}>
          <span className={styles.icon}>{badge.icon}</span>
          <h5>{badge.name}</h5>
          <small>{badge.description}</small>
        </div>
      ))
    ) : (
      <p>No badges yet. Start learning to earn them!</p>
    )}
  </div>
);

export default BadgeDisplay;