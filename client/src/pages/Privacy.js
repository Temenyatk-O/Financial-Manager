import React from "react";
import Layout from "../components/Layout";
//Componente publico de Privacidad, no es documente oficial
const Privacy = () => {
  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>Privacy Policy</h1>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>1. Information We Collect</h2>
          <p style={styles.text}>
            We don't collect any information you provide directly to us when you
            create an account, use our services, or communicate with us.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>2. How We Use Your Information</h2>
          <p style={styles.text}>
            We don't use the information we collect, it's ony for educational
            purposes
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>3. Data Security</h2>
          <p style={styles.text}>
            Your account information is protected by a password. You are
            responsible for keeping your password confidential.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>4. Changes to This Policy</h2>
          <p style={styles.text}>
            We will not update any policies or terms because this is a demo site
          </p>
        </div>
      </div>
    </Layout>
  );
};
// Estilos internos para componente de privacidad
const styles = {
  container: {
    width: "100%",
    maxWidth: "800px",
    padding: "40px 20px",
  },
  title: {
    marginBottom: "30px",
    color: "white",
    textAlign: "center",
  },
  section: {
    border: "1px solid #2a3042",
    marginBottom: "30px",
    backgroundColor: "#1c2130",
    borderRadius: "8px",
    padding: "20px",
  },
  sectionTitle: {
    color: "#4a76fd",
    marginBottom: "15px",
    fontSize: "18px",
  },
  text: {
    color: "#c9d1e0",
    lineHeight: "1.6",
    marginBottom: "15px",
    fontSize: "14px",
  },
};

export default Privacy;
