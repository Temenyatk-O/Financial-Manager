//Las rutas para manejar las categorías de productos
const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category");

router.get("/", categoryController.getCategories); //Recibir datos
router.post("/", categoryController.addCategory); //Enviar datos

module.exports = router;
