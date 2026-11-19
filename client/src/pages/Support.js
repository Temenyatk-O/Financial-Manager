import React, { useState } from "react";
import Layout from "../components/Layout";
//Componente publico de soporte con formulario de contacto,no se envia al servidor
const Support = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Cuando se envie el formulario, para poder enviarlo a un servidor, de momento es una muestra,tambien podemos ver el formulario rellenado en la consola,despues de enviar aparecera el menssaje
    console.log({ name, email, subject, message });
    setSubmitted(true);

    // Resetear el formulario despues de enviar
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");

    // El tiempo de espera despues de enviar el mensaje
    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>Support</h1>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Need Help?</h2>
          <p style={styles.text}>
            Our support team is here to help you with any questions or issues
            you may have with the Financial Manager application.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Frequently Asked Questions</h2>

          <h3 style={styles.question}>How do I reset my password?</h3>
          <p style={styles.text}>
            You can reset your password by clicking on the "Forgot password?"
            link on the login page and following the instructions sent to your
            email.
          </p>

          <h3 style={styles.question}>Is my financial data secure?</h3>
          <p style={styles.text}>
            Your information is never shared with third parties without your
            explicit consent.
          </p>
        </div>
        {/* El formulario para el envio de sugestiones, los mensajes no se envian a ningun lado de momento pero se podria ampliar para recibirlos*/}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Contact Us</h2>
          {/*Si el formulario ha sido rellenado correctamente aparecera este mensaje*/}
          {submitted ? (
            <div style={styles.successMessage}>
              Thank you! Your message has been sent. We'll get back to you
              shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{ ...styles.input, height: "100px" }}
                  required
                />
              </div>
              <button type="submit" style={styles.button}>
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
};
// Estilos internos para componente de soporte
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
  question: {
    color: "white",
    marginBottom: "10px",
    fontSize: "16px",
  },
  form: {
    width: "100%",
  },
  formGroup: {
    marginBottom: "15px",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    color: "#c9d1e0",
    fontSize: "14px",
  },
  input: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#212634",
    border: "1px solid transparent",
    borderRadius: "4px",
    color: "white",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#4a76fd",
    border: "none",
    borderRadius: "4px",
    color: "white",
    fontSize: "16px",
    cursor: "pointer",
  },
  successMessage: {
    padding: "15px",
    backgroundColor: "rgba(74, 118, 253, 0.2)",
    color: "#4a76fd",
    borderRadius: "4px",
    textAlign: "center",
  },
};

export default Support;
