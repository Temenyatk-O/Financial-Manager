import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n, type Language } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';
import styles from './Header.module.css';

const LANGUAGES: Language[] = ['EN', 'ES'];

export default function Header() {
  const { isAuthenticated, logout } = useAuth();
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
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
                <>
                  <li>
                    <Link to="/dashboard" className={styles.navLink}>
                      {t('nav.dashboard')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/settings" className={styles.navLink}>
                      {t('nav.settings')}
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/docs" className={styles.navLink}>
                  {t('nav.docs')}
                </Link>
              </li>
              <li>
                <Link to="/support" className={styles.navLink}>
                  {t('nav.support')}
                </Link>
              </li>
            </ul>
          </nav>

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.langButton}
              aria-label={`Toggle color theme (current: ${theme})`}
              aria-pressed={theme === 'light'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>

            <div className={styles.langWrapper} ref={langWrapperRef}>
              <button
                type="button"
                className={styles.langButton}
                aria-label={`Language: ${lang}`}
                aria-expanded={menuOpen}
                aria-haspopup="listbox"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span>{lang}</span>
                <span aria-hidden="true">{menuOpen ? '▲' : '▼'}</span>
              </button>

              {menuOpen && (
                <ul className={styles.dropdown} role="listbox" aria-label="Select language">
                  {LANGUAGES.map((item) => (
                    <li key={item} role="option" aria-selected={lang === item}>
                      <button
                        type="button"
                        className={`${styles.optionButton} ${
                          lang === item ? styles.optionActive : ''
                        }`}
                        onClick={() => {
                          setLang(item);
                          setMenuOpen(false);
                        }}
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isAuthenticated && (
              <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
                {t('nav.logout')}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
