import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

// El componenete para el registro de nuevos usuarios
const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  //Funcion para validar la longitud requerida de contraseña
  const validatePassword = (password) => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    //Validación de coincidencia de contraseñas
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      // Realiza la solicitud de registro al backend
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Si el registro es exitoso, muestra un mensaje de éxito y navega a la página de inicio
      setSuccess("Registration successful! Redirecting to login...");

      // Limpia los campos del formulario
      setTimeout(() => {
        navigate("/", {
          state: { message: "Registration successful! Please log in." },
        });
      }, 2000);
    } catch (error) {
      console.error("Registration error:", error);
      setError(error.message || "Failed to register. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Maneja el cambio de contraseña y valida la longitud mínima,funciona para mostrar el error si la contraseña es demasiado corta,pero no cambia la contraseña en la base de datos
  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);

    if (error && newPassword.length >= 8) {
      setError("");
    }
  };
  // Renderizar el formulario de registro
  return (
    <Layout>
      <div style={styles.formContainer}>
        <h2 style={styles.formTitle}>Create account</h2>

        {error && <div style={styles.errorMessage}>{error}</div>}
        {success && <div style={styles.successMessage}>{success}</div>}

        {/* Formulario de registro con email y contraseña */}
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Name</label>
            <input
              type="text"
              style={styles.formInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
              disabled={isLoading}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Email</label>
            <input
              type="email"
              style={styles.formInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@example.com"
              required
              disabled={isLoading}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Password</label>
            <div style={styles.passwordInputContainer}>
              <input
                type={showPassword ? "text" : "password"}
                style={styles.formInput}
                value={password}
                onChange={handlePasswordChange}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                style={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? "●" : "○"}
              </button>
            </div>
            <div style={styles.passwordHint}>
              Password must be at least 8 characters long
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Confirm Password</label>
            <div style={styles.passwordInputContainer}>
              <input
                type={showPassword ? "text" : "password"}
                style={styles.formInput}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <button type="submit" style={styles.formButton} disabled={isLoading}>
            {isLoading ? "Creating account..." : "Sign up"}
          </button>

          <div style={styles.formFooter}>
            Already have an account?{" "}
            <Link to="/" style={styles.textLink}>
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </Layout>
  );
};

// Estilos internos para componente de registro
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
  passwordInputContainer: {
    position: "relative",
  },
  passwordToggle: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    color: "#8994a9",
    cursor: "pointer",
  },
  passwordHint: {
    fontSize: "12px",
    color: "#8994a9",
    marginTop: "4px",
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
    opacity: 1,
  },
  "formButton:disabled": {
    opacity: 0.6,
    cursor: "not-allowed",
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
  errorMessage: {
    backgroundColor: "#ff4757",
    color: "#ffffff",
    padding: "12px",
    borderRadius: "4px",
    marginBottom: "20px",
    fontSize: "14px",
    textAlign: "center",
    border: "1px solid #ff3742",
  },
  successMessage: {
    backgroundColor: "#2ed573",
    color: "#ffffff",
    padding: "12px",
    borderRadius: "4px",
    marginBottom: "20px",
    fontSize: "14px",
    textAlign: "center",
    border: "1px solid #26d467",
  },
};
export default Register;
