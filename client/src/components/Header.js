import React, { useState } from "react";
import { Link } from "react-router-dom";
//El componente Header es la cabecera de la aplicacion
const Header = () => {
  const [selectedLang, setSelectedLang] = useState("EN"); //El lenguaje por defecto es ingles
  const [showDropdown, setShowDropdown] = useState(false);

  const languages = ["EN", "ES", "FR", "DE"]; //Muestra de iddiomas disponibles

  return (
    <header style={styles.header}>
      <div style={styles.logo}>
        {/*El logo de la aplicacion, que es un enlace a la pagina principal*/}
        <Link to="/" style={styles.logoLink}>
          <span style={styles.logoText}>Financial</span>
          <div style={styles.logoIcon}></div>
          <span style={styles.logoText}>Manager</span>
        </Link>
      </div>
      {/*El menu para poder elegir el lenguaje de la pagina,solo es demo,no cambia el lenguje entero de la app*/}
      <div style={styles.languageWrapper}>
        <div
          style={styles.language}
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <span>{selectedLang} ▼</span>
        </div>
        {showDropdown && (
          <div style={styles.dropdown}>
            {languages.map((language) => (
              <div
                key={language}
                style={styles.option}
                onClick={() => {
                  setSelectedLang(language);
                  setShowDropdown(false);
                }}
              >
                {language}
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
// Estilos internos de componenete header
const styles = {
  header: {
    display: "flex",
    border: "1px solid #2a3042",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 40px",
    backgroundColor: "rgba(28, 33, 48, 0.7)",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    fontSize: "24px",
  },
  logoLink: {
    display: "flex",
    alignItems: "center",
    textDecoration: "none",
    color: "white",
  },
  logoText: {
    fontWeight: "500",
  },
  logoIcon: {
    width: "20px",
    height: "20px",
    backgroundColor: "#4a76fd",
    margin: "0 8px",
    borderRadius: "4px",
  },
  languageWrapper: {
    position: "relative",
  },
  language: {
    fontSize: "14px",
    color: "#8994a9",
    cursor: "pointer",
    userSelect: "none",
  },
  dropdown: {
    position: "absolute",
    right: 0,
    top: "100%",
    marginTop: "6px",
    backgroundColor: "#1c2130",
    border: "1px solid #2a3042",
    borderRadius: "6px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    zIndex: 10,
  },
  option: {
    padding: "8px 12px",
    color: "#8994a9",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
};

export default Header;
