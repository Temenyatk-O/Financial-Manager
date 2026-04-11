// Las rutas para manejar el inicio de sesión y el registro de usuarios
const express = require("express");
const router = express.Router();
const { login, register } = require("../controllers/auth");

router.post("/login", login); //Enviar datos para iniciar sesión
router.post("/register", register); //Enviar datos para registrar un nuevo usuario

module.exports = router;
