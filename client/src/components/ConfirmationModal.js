import React from "react";
//Funcion que renderiza un compenente de confirmacion al borrar losa datos
function ConfirmationModal({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;
  //Renderiza un confirmacion con un titulo, mensaje y botones de confirmacion y cancelacion
  return (
    <div style={modalStyles.overlay}>
      <div style={modalStyles.modalContent}>
        <h3 style={modalStyles.title}>{title}</h3>
        <p style={modalStyles.message}>{message}</p>
        <div style={modalStyles.buttonGroup}>
          <button
            style={{ ...modalStyles.button, ...modalStyles.confirmButton }}
            onClick={onConfirm}
          >
            Confirm
          </button>
          <button
            style={{ ...modalStyles.button, ...modalStyles.cancelButton }}
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
//Estilos internos del componente de confirmacion
const modalStyles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: "#1a1e2a",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 8px 16px rgba(0, 0, 0, 0.5)",
    maxWidth: "400px",
    width: "90%",
    textAlign: "center",
    color: "#e0e0e0",
    border: "1px solid #333",
  },
  title: {
    fontSize: "1.8em",
    marginBottom: "15px",
    color: "#4a76fd",
  },
  message: {
    fontSize: "1.1em",
    marginBottom: "25px",
    color: "#8994a9",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "center",
    gap: "15px",
  },
  button: {
    padding: "12px 25px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "1em",
    fontWeight: "bold",
    transition: "background-color 0.2s ease",
  },
  confirmButton: {
    backgroundColor: "#f44336",
  },
  cancelButton: {
    backgroundColor: "#8994a9",
    color: "white",
  },
};

export default ConfirmationModal;
