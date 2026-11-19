import React from "react";
import Layout from "../components/Layout";
//Componente publico de Documentacion, no es documente oficial
const Documentation = () => {
  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>Documentation</h1>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Getting Started</h2>
          <p style={styles.text}>
            Welcome to the Financial Manager documentation. This guide will help
            you understand how to use our application effectively.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Account Management</h2>
          <h3 style={styles.subsectionTitle}>Creating an Account</h3>
          <p style={styles.text}>
            To create an account, click on the "Sign up" link on the login page
            and follow the registration process.
          </p>

          <h3 style={styles.subsectionTitle}>Login</h3>
          <p style={styles.text}>
            Enter your email and password to access your account. If you forgot
            your password, click on the "Forgot password?" link.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Dashboard Overview</h2>
          <p style={styles.text}>
            The dashboard provides an overview of your financial status,
            including:
          </p>
          <ul style={styles.list}>
            <li style={styles.listItem}>Account balances</li>
            <li style={styles.listItem}>Recent transactions</li>
            <li style={styles.listItem}>Financial analytics</li>
            <li style={styles.listItem}>Budget tracking</li>
          </ul>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Managing Transactions</h2>
          <p style={styles.text}>
            You can add, edit, and categorize transactions to keep track of your
            expenses and income. The system automatically generates reports
            based on your transaction history.
          </p>
        </div>
      </div>
    </Layout>
  );
};
// Estilos internos para componente de documentacion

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
  subsectionTitle: {
    color: "white",
    marginBottom: "10px",
    fontSize: "16px",
  },
  text: {
    color: "#c9d1e0",
    lineHeight: "1.6",
    marginBottom: "15px",
    fontSize: "14px",
  },
  list: {
    marginLeft: "20px",
    marginBottom: "15px",
  },
  listItem: {
    color: "#c9d1e0",
    margin: "8px 0",
    fontSize: "14px",
  },
};

export default Documentation;
