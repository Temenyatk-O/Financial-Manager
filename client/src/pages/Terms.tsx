import Layout from '../components/Layout';
import styles from './StaticPage.module.css';

export default function Terms() {
  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>Terms and Conditions</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>1. Acceptance of Terms</h2>
          <p className={styles.text}>
            By accessing and using the Financial Manager application, you accept and agree to be
            bound by the terms and conditions outlined in this agreement.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>2. User Accounts</h2>
          <p className={styles.text}>
            You are responsible for safeguarding your account credentials and for all activities
            that occur under your account.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>3. Privacy</h2>
          <p className={styles.text}>
            Your privacy is important to us. Our Privacy Policy explains how we collect, use, and
            protect your information.
          </p>
        </section>
      </div>
    </Layout>
  );
}
