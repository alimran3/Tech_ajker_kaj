import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome } from 'react-icons/fi';
import styles from './NotFound.module.css';

const NotFound = () => (
  <div className={styles.container}>
    <div className="glass-card">
      <h1>404</h1>
      <p>The page you're looking for can't be found.</p>
      <Link to="/" className="back-to-home">
        <FiHome /> Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;