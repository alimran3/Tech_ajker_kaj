import React from 'react';
import styles from './Footer.module.css';

const Footer = () => (
  <footer className={styles.footer}>
    <p>&copy; {new Date().getFullYear()} TeachSphere &middot; Next Generation Learning Platform</p>
    <div className={styles.footerLinks}>
      <a href="/privacy" className={styles.footerLink}>Privacy Policy</a>
      <a href="/terms" className={styles.footerLink}>Terms of Service</a>
      <a href="/contact" className={styles.footerLink}>Contact Us</a>
    </div>
    <div className={styles.footerCopyright}>
      Built with passion &bull; Glassmorphism Design
    </div>
  </footer>
);

export default Footer;