import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>All rights reserved. © 2026 Financial Manager</p>
        <nav aria-label="Footer">
          <ul className={styles.navList}>
            <li>
              <Link to="/terms" className={styles.link}>
                Terms and conditions
              </Link>
            </li>
            <li>
              <Link to="/privacy" className={styles.link}>
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/docs" className={styles.link}>
                Documentation
              </Link>
            </li>
            <li>
              <Link to="/support" className={styles.link}>
                Support
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
