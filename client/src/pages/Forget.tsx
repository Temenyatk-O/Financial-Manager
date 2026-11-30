import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient, ApiClientError } from '../api/client';
import Layout from '../components/Layout';
import styles from './Auth.module.css';

export default function Forget() {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [devToken, setDevToken] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const emailId = useId();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage('');
    setErrorMessage('');
    setDevToken('');
    if (!email.trim()) return;

    setSubmitting(true);
    try {
      const res = await apiClient.post<{
        success: boolean;
        message: string;
        devResetToken?: string;
        resetToken?: string;
      }>('/auth/forgot-password', { email: email.trim() }, { skipAuthRedirect: true });

      setStatusMessage(res.message);
      const token = res.devResetToken || res.resetToken;
      if (token) {
        setDevToken(token);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : 'Failed to request password reset.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className={styles.card} aria-labelledby="forget-heading">
        <h1 id="forget-heading" className={styles.title}>
          Forgot Password
        </h1>

        {errorMessage && (
          <div role="alert" className={styles.errorAlert}>
            {errorMessage}
          </div>
        )}
        {statusMessage && (
          <div role="status" aria-live="polite" className={styles.successStatus}>
            <p>{statusMessage}</p>
            {devToken && (
              <p style={{ marginTop: '0.5rem' }}>
                <Link to={`/reset-password?token=${encodeURIComponent(devToken)}`} className={styles.link}>
                  Proceed to Reset Password
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor={emailId} className={styles.label}>
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@example.com"
              required
              disabled={submitting}
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>

          <p className={styles.footerText}>
            Remember your password?{' '}
            <Link to="/" className={styles.link}>
              Sign in
            </Link>
          </p>
        </form>
      </section>
    </Layout>
  );
}
