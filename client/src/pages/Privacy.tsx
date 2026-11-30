import Layout from '../components/Layout';
import styles from './StaticPage.module.css';

export default function Privacy() {
  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>Privacy Policy</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>1. Information We Collect</h2>
          <p className={styles.text}>
            We store only the account and financial tracking records you explicitly provide within
            your Financial Manager workspace.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>2. Data Security</h2>
          <p className={styles.text}>
            Passwords are hashed using bcrypt and protected endpoints require a signed JWT access
            token scoped strictly to your account.
          </p>
        </section>
      </div>
    </Layout>
  );
}
