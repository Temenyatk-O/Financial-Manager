//Raiz de la aplicación React
import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Forget from "./pages/Forget";
import Dashboard from "./pages/Dashboard";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Documentation from "./pages/Documentation";
import Support from "./pages/Support";
import "./styles/global.css";
//Funcion que renderiza la aplicación y maneja las rutas
function App() {
  const [dbStatus, setDbStatus] = useState("checking");
  // Estado para manejar el estado de la conexión a la base de datos
  useEffect(() => {
    fetch("http://localhost:5000/api/ping-db")
      .then((res) => res.json())
      .then((data) => {
        console.log(" DB Connection:", data.message);
        setDbStatus("connected");
      })
      .catch((err) => {
        console.error("DB Connection failed:", err);
        setDbStatus("failed");
      });
  }, []);
  // Función para verificar si el usuario está autenticado
  const isAuthenticated = () => {
    const user = localStorage.getItem("user");
    return user !== null;
  };
  // Componente de ruta protegida que redirige a la página de inicio si el usuario no está autenticado
  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated()) {
      return <Navigate to="/" />;
    }
    return children;
  };
  // Renderiza la aplicación con las rutas definidas
  return (
    <>
      {/*Muestra el mensaje si no hay conexión con BD*/}
      {dbStatus === "failed" && (
        <div
          style={{
            backgroundColor: "#ffebee",
            color: "#c62828",
            padding: "10px",
            textAlign: "center",
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            fontFamily: "Arial, sans-serif",
          }}
        >
          Database connection failed. Some features may not work correctly.
        </div>
      )}
      {/*Renderiza el Router que maneja rutas entre las paginas*/}
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forget" element={<Forget />} />

          <Route
            path="/dashboard"
            element={
              // Componente de ruta protegida
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          {/*Rutas publicas para el pie de la pagina */}
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/docs" element={<Documentation />} />
          <Route path="/support" element={<Support />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
