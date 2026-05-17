import React from 'react';
import styles from './LoadingSpinner.module.css';

const LoadingSpinner = ({ size = 40, color = '#2196F3', variant = 'circular' }) => {
  if (variant === 'linear') {
    return (
      <div className={styles.linearProgress}>
        <div className={styles.linearProgressBar}></div>
      </div>
    );
  }
  
  return (
    <div className={styles.spinner} style={{ width: size, height: size }}></div>
  );
};

export default LoadingSpinner;