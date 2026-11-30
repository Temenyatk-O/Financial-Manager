import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Header.module.css';

const LANGUAGES = ['EN', 'ES'] as const;

export default function Header() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState<(typeof LANGUAGES)[number]>('EN');
  const [menuOpen, setMenuOpen] = useState(false);
  const langWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (langWrapperRef.current && !langWrapperRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={isAuthenticated ? '/dashboard' : '/'} className={styles.brandLink}>
          <span>Financial</span>
          <span className={styles.brandMark} aria-hidden="true" />
          <span>Manager</span>
        </Link>

        <div className={styles.navGroup}>
          <nav aria-label="Primary">
            <ul className={styles.navList}>
              {isAuthenticated && (
                <li>
                  <Link to="/dashboard" className={styles.navLink}>
                    Dashboard
                  </Link>
                </li>
              )}
              <li>
                <Link to="/docs" className={styles.navLink}>
                  Docs
                </Link>
              </li>
              <li>
                <Link to="/support" className={styles.navLink}>
                  Support
                </Link>
              </li>
            </ul>
          </nav>

          <div className={styles.controls}>
            <div className={styles.langWrapper} ref={langWrapperRef}>
              <button
                type="button"
                className={styles.langButton}
                aria-label={`Language: ${selectedLang}`}
                aria-expanded={menuOpen}
                aria-haspopup="listbox"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span>{selectedLang}</span>
                <span aria-hidden="true">{menuOpen ? '▲' : '▼'}</span>
              </button>

              {menuOpen && (
                <ul className={styles.dropdown} role="listbox" aria-label="Select language">
                  {LANGUAGES.map((lang) => (
                    <li key={lang} role="option" aria-selected={selectedLang === lang}>
                      <button
                        type="button"
                        className={`${styles.optionButton} ${
                          selectedLang === lang ? styles.optionActive : ''
                        }`}
                        onClick={() => {
                          setSelectedLang(lang);
                          setMenuOpen(false);
                        }}
                      >
                        {lang}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isAuthenticated && (
              <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
