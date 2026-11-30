import Layout from '../components/Layout';
import styles from './StaticPage.module.css';

export default function Documentation() {
  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>Documentation</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Getting Started</h2>
          <p className={styles.text}>
            Welcome to the Financial Manager documentation. This guide helps you manage your
            income, expenses, and savings goals.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Account Management</h2>
          <h3 className={styles.subsectionTitle}>Creating an Account</h3>
          <p className={styles.text}>
            Select Sign up on the login page and register with your name, email, and a password of
            at least 8 characters.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Dashboard Overview</h2>
          <ul className={styles.list}>
            <li>Overall account balance and visual bar summary</li>
            <li>Spending breakdown by expense category</li>
            <li>Transaction creation, inline editing, and deletion</li>
            <li>Savings goals tracking with per-goal progress</li>
          </ul>
        </section>
      </div>
    </Layout>
  );
}
