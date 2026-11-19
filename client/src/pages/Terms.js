import React from "react";
import Layout from "../components/Layout";
//Componente publico de Terminos, no es documente oficial
const Terms = () => {
  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>Terms and Conditions</h1>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>1. Acceptance of Terms</h2>
          <p style={styles.text}>
            By accessing and using the Financial Manager application, you accept
            and agree to be bound by the terms and conditions outlined in this
            agreement. If you do not agree to these terms, please do not use our
            services.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>2. User Accounts</h2>
          <p style={styles.text}>
            To access certain features of the application, you may be required
            to register for an account. You agree to provide accurate and
            complete information during the registration process and to update
            such information to keep it accurate and current.
          </p>
          <p style={styles.text}>
            You are responsible for safeguarding your account credentials and
            for all activities that occur under your account. You agree to
            notify us immediately of any unauthorized use of your account.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>3. Privacy</h2>
          <p style={styles.text}>
            Your privacy is important to us. Our Privacy Policy explains how we
            collect, use, and protect your information. By using our
            application, you agree to the collection and use of information in
            accordance with our Privacy Policy.
          </p>
        </div>
      </div>
    </Layout>
  );
};
// Estilos internos para componente de terminos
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

export default Terms;
