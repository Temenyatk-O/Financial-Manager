import React, { useId, useState } from 'react';
import Layout from '../components/Layout';
import styles from './StaticPage.module.css';

export default function Support() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const subjectId = useId();
  const messageId = useId();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>Support</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
          <h3 className={styles.subsectionTitle}>How do I reset my password?</h3>
          <p className={styles.text}>
            Use the Forgot password link on the sign-in screen to request a password reset.
          </p>
          <h3 className={styles.subsectionTitle}>Is my financial data isolated?</h3>
          <p className={styles.text}>
            Yes. Every transaction and goal query is authenticated and scoped strictly to your user
            account.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Contact Us</h2>
          {submitted ? (
            <div role="status" aria-live="polite" className={styles.successStatus}>
              Thank you! Your message has been recorded.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor={nameId} className={styles.label}>
                  Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id={nameId}
                  name="name"
                  type="text"
                  autoComplete="name"
                  className={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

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
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor={subjectId} className={styles.label}>
                  Subject <span aria-hidden="true">*</span>
                </label>
                <input
                  id={subjectId}
                  name="subject"
                  type="text"
                  className={styles.input}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor={messageId} className={styles.label}>
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id={messageId}
                  name="message"
                  className={`${styles.input} ${styles.textarea}`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className={styles.submitBtn}>
                Send Message
              </button>
            </form>
          )}
        </section>
      </div>
    </Layout>
  );
}
