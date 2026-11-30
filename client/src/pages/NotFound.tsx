import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import styles from './StaticPage.module.css';

export default function NotFound() {
  return (
    <Layout>
      <div className={styles.container}>
        <section className={styles.section}>
          <h1 className={styles.title}>Page Not Found</h1>
          <p className={styles.text}>The page you requested does not exist.</p>
          <Link to="/" className={styles.linkBtn}>
            Return to Home
          </Link>
        </section>
      </div>
    </Layout>
  );
}
