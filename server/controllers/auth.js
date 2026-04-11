// Controlador de autenticación para manejar el inicio de sesión y el registro de usuarios,la exportacion de funciones esta hecha para que se pueda importar en el archivo de rutas directamente sin exportar funciones
const db = require("../db");

// Function para validar la contraseña
const validatePassword = (password) => {
  if (!password) {
    return "Password is required";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long";
  }
  return null;
};

//Funcion para manejar el inicio de sesión de usuarios
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password are required" });
  }

  // Validacion de email y contraseña
  db.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email],
    (err, results) => {
      if (err) {
        console.error("Database error during login:", err);
        return res
          .status(500)
          .json({ success: false, message: "Internal server error" });
      }

      //Validar si existe el usuario
      if (results.length === 0) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid email or password" });
      }

      const user = results[0];

      //Confirmar si la co9ntraseña es correcta
      if (password === user.password_hash) {
        const { password_hash, ...userData } = user;

        return res.status(200).json({
          success: true,
          message: "Login successful",
          user: userData,
        });
      } else {
        return res
          .status(401)
          .json({ success: false, message: "Invalid email or password" });
      }
    }
  );
};

// Funcion para manejar el registro de nuevos usuarios
const register = (req, res) => {
  const { name, email, password } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required",
    });
  }

  // Validacion de la contraseña
  const passwordError = validatePassword(password);
  if (passwordError) {
    return res.status(400).json({
      success: false,
      message: passwordError,
    });
  }

  // Comprobar si el usuario ya existe
  db.query("SELECT id FROM users WHERE email = ?", [email], (err, results) => {
    if (err) {
      console.error(" Database error during registration:", err);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }

    if (results.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Insertar nuevo usuario en la base de datos
    db.query(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, password],
      (err, results) => {
        if (err) {
          console.error(" Failed to register user:", err);
          return res.status(500).json({
            success: false,
            message: "Failed to create user",
          });
        }

        // Si la inserción es exitosa, enviar respuesta
        res.status(201).json({
          success: true,
          message: "User registered successfully",
          userId: results.insertId,
        });
      }
    );
  });
};
//Exportar funciones
module.exports = {
  login,
  register,
};
