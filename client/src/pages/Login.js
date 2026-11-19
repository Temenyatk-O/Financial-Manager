import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Layout from "../components/Layout";
//El componente Login permite a los usuarios entrar al sistema con su correo electrónico y contraseña.
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  //Comprobar si hay un mensaje de éxito en el estado
  React.useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
      //Borar el mensaje y recargar la pagina
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      //Enviar solicitud de inicio de sesión al servidor
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      //Si el inicio de sesión es exitoso guarda los datos del usuario en localStorage
      localStorage.setItem("user", JSON.stringify(data.user));
      setSuccess("Login successful! Redirecting...");

      //Redirigir al usuario al dashboard después de 1.5 segundos
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      setError(err.message || "An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };
  //Renderizar el formulario de inicio de sesión
  return (
    <Layout>
      <div style={styles.formContainer}>
        <h2 style={styles.formTitle}>Enter to system</h2>

        {error && <div style={styles.errorMessage}>{error}</div>}
        {success && <div style={styles.successMessage}>{success}</div>}

        <form onSubmit={handleSubmit}>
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
                onChange={(e) => setPassword(e.target.value)}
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

            <div style={styles.textRight}>
              <Link to="/forget" style={styles.textLink}>
                Forgot password?
              </Link>
            </div>
          </div>

          <button type="submit" style={styles.formButton} disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </button>

          <div style={styles.formFooter}>
            Don't have an account?{" "}
            <Link to="/register" style={styles.textLink}>
              Sign up
            </Link>
          </div>
        </form>
      </div>
    </Layout>
  );
};

// Estilos internos de componenete login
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
  textRight: {
    textAlign: "right",
    marginTop: "8px",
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

export default Login;
