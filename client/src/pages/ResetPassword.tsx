import React, { useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient, ApiClientError } from '../api/client';
import Layout from '../components/Layout';
import styles from './Auth.module.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(() => searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const tokenId = useId();
  const newPwdId = useId();
  const confirmId = useId();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post<{ success: boolean; message: string }>(
        '/auth/reset-password',
        { token: token.trim(), newPassword },
        { skipAuthRedirect: true }
      );
      setStatusMessage(res.message);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : 'Failed to reset password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className={styles.card} aria-labelledby="reset-heading">
        <h1 id="reset-heading" className={styles.title}>
          Reset Password
        </h1>

        {errorMessage && (
          <div role="alert" className={styles.errorAlert}>
            {errorMessage}
          </div>
        )}
        {statusMessage && (
          <div role="status" aria-live="polite" className={styles.successStatus}>
            {statusMessage}{' '}
            <Link to="/" className={styles.link}>
              Sign in
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor={tokenId} className={styles.label}>
              Reset Token <span aria-hidden="true">*</span>
            </label>
            <input
              id={tokenId}
              type="text"
              className={styles.input}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor={newPwdId} className={styles.label}>
              New Password <span aria-hidden="true">*</span>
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
              disabled={submitting}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor={confirmId} className={styles.label}>
              Confirm New Password <span aria-hidden="true">*</span>
            </label>
            <input
              id={confirmId}
              type="password"
              autoComplete="new-password"
              className={styles.input}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </section>
    </Layout>
  );
}
