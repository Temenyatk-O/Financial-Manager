import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import styles from './Auth.module.css';

export default function Forget() {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const emailId = useId();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setStatusMessage(
      'Password reset email delivery is not enabled yet. Contact support or wait for Phase 5.7.'
    );
  };

  return (
    <Layout>
      <section className={styles.card} aria-labelledby="forget-heading">
        <h1 id="forget-heading" className={styles.title}>
          Forgot Password
        </h1>

        {statusMessage && (
          <div role="status" aria-live="polite" className={styles.successStatus}>
            {statusMessage}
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
            />
          </div>

          <button type="submit" className={styles.submitBtn}>
            Send reset link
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
