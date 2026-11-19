import React from "react";
import { Link } from "react-router-dom";
//El componenete Footer es el pie de pagina de la aplicacion
const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.copyright}>All rights reserved. © 2025</div>
      <div style={styles.links}>
        {/*Permite la navegacion por los paginas publicas */}
        <Link to="/terms" style={styles.link}>
          Terms and conditions
        </Link>
        <Link to="/privacy" style={styles.link}>
          Privacy policy
        </Link>
        <Link to="/docs" style={styles.link}>
          Documentation
        </Link>
      </div>
      <div style={styles.support}>
        <Link to="/support" style={styles.link}>
          Support
        </Link>
      </div>
    </footer>
  );
};
// Estilos internos de componenete footer
const styles = {
  footer: {
    border: "1px solid #2a3042",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 20px",
    backgroundColor: "rgba(28, 33, 48, 0.5)",
    color: "#8994a9",
    fontSize: "14px",
  },
  copyright: {
    flex: "1",
    display: "flex",
    justifyContent: "flex-start",
  },
  links: {
    flex: "1",
    display: "flex",
    justifyContent: "center",
    gap: "20px",
  },
  link: {
    fontSize: "14px",
    color: "#8994a9",
    textDecoration: "none",
  },

  support: {
    flex: "1",
    display: "flex",
    justifyContent: "flex-end",
  },
};

export default Footer;
