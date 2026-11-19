import React, { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
//El componenete para la Recuperacion de contraseña
const Forget = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    //Simulacion de envio de correo para recuperacion de contraseña
    if (!email) {
      alert("Please enter your email");
      return;
    }
    alert("Password reset link sent to your email");
  };
  //Renderizar el formulario de recuperacion de contraseña
  return (
    <Layout>
      <div style={styles.formContainer}>
        <h2 style={styles.formTitle}>Forgot Password</h2>
        {/*Formulario de recuparcion de contraseña*/}
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Enter your email</label>
            <input
              type="email"
              style={styles.formInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@example.com"
              required
            />
          </div>

          <button type="submit" style={styles.formButton}>
            Send reset link
          </button>

          <div style={styles.formFooter}>
            Remember your password?{" "}
            <Link to="/" style={styles.textLink}>
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </Layout>
  );
};
// Estilos internos para componente de recuperacion
const styles = {
  formContainer: {
    backgroundColor: "#1c2130",
    borderRadius: "8px",
    padding: "40px",
    width: "100%",
    maxWidth: "420px",
    margin: "0 auto",
    border: "1px solid #2a3042",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
  },
  formTitle: {
    textAlign: "center",
    marginBottom: "20px",
    fontWeight: "600",
    color: "#ffffff",
  },
  formGroup: {
    marginBottom: "20px",
  },
  formLabel: {
    display: "block",
    marginBottom: "8px",
    fontSize: "14px",
    color: "#ffffff",
  },
  formInput: {
    width: "100%",
    padding: "12px 16px",
    backgroundColor: "#212634",
    border: "1px solid #2e3446",
    borderRadius: "4px",
    color: "#ffffff",
    fontSize: "14px",
    transition: "border-color 0.2s ease",
  },
  formButton: {
    width: "100%",
    backgroundColor: "#4a76fd",
    color: "white",
    borderRadius: "4px",
    padding: "12px",
    fontSize: "16px",
    cursor: "pointer",
    marginTop: "10px",
    border: "1px solid #5a86fd",
    transition: "background-color 0.2s ease",
  },
  formFooter: {
    marginTop: "16px",
    textAlign: "center",
    fontSize: "14px",
    color: "#8994a9",
  },
  textLink: {
    color: "#4a76fd",
    textDecoration: "none",
  },
};

export default Forget;
