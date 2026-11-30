import React, { useId, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { User } from '../api/types';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useI18n, type Language } from '../context/I18nContext';
import { useTheme, type Theme } from '../context/ThemeContext';
import styles from './StaticPage.module.css';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'MXN'];

export default function AccountSettings() {
  const { user, updateUser } = useAuth();
  const { lang, setLang, t } = useI18n();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.currency || 'USD');
  const [profileStatus, setProfileStatus] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const nameId = useId();
  const currencyId = useId();
  const currentPwdId = useId();
  const newPwdId = useId();
  const themeId = useId();
  const langId = useId();

  const handleProfileSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileStatus('');
    setProfileError('');
    setSavingProfile(true);
    try {
      const res = await apiClient.patch<{ user: User }>('/users/me', {
        name: name.trim(),
        currency,
      });
      updateUser(res.user);
      setProfileStatus('Profile updated successfully.');
    } catch (err) {
      setProfileError(err instanceof ApiClientError ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordStatus('');
    setPasswordError('');
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }

    setSavingPassword(true);
    try {
      await apiClient.post('/auth/change-password', { currentPassword, newPassword });
      setPasswordStatus('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordError(err instanceof ApiClientError ? err.message : 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>{t('settings.title')}</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('settings.profile')}</h2>
          {profileError && (
            <div role="alert" style={{ color: 'var(--danger-text)', fontWeight: 600 }}>
              {profileError}
            </div>
          )}
          {profileStatus && (
            <div role="status" aria-live="polite" className={styles.successStatus}>
              {profileStatus}
            </div>
          )}

          <form onSubmit={handleProfileSave} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor={nameId} className={styles.label}>
                Name
              </label>
              <input
                id={nameId}
                type="text"
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={savingProfile}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor={currencyId} className={styles.label}>
                Preferred Currency
              </label>
              <select
                id={currencyId}
                className={styles.input}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={savingProfile}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('settings.password')}</h2>
          {passwordError && (
            <div role="alert" style={{ color: 'var(--danger-text)', fontWeight: 600 }}>
              {passwordError}
            </div>
          )}
          {passwordStatus && (
            <div role="status" aria-live="polite" className={styles.successStatus}>
              {passwordStatus}
            </div>
          )}

          <form onSubmit={handlePasswordChange} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor={currentPwdId} className={styles.label}>
                Current Password
              </label>
              <input
                id={currentPwdId}
                type="password"
                autoComplete="current-password"
                className={styles.input}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                disabled={savingPassword}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor={newPwdId} className={styles.label}>
                New Password (min 8 chars)
              </label>
              <input
                id={newPwdId}
                type="password"
                autoComplete="new-password"
                minLength={8}
                className={styles.input}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                disabled={savingPassword}
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('settings.preferences')}</h2>
          <div className={styles.form}>
            <div className={styles.field}>
              <label htmlFor={themeId} className={styles.label}>
                Color Theme
              </label>
              <select
                id={themeId}
                className={styles.input}
                value={theme}
                onChange={(e) => setTheme(e.target.value as Theme)}
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor={langId} className={styles.label}>
                Language
              </label>
              <select
                id={langId}
                className={styles.input}
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
              >
                <option value="EN">English (EN)</option>
                <option value="ES">Español (ES)</option>
              </select>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
