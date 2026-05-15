const express = require('express');
const router = express.Router();
const { registrarUsuario, listarUsuarios } = require('../controllers/authController');
const { verificarToken, verificarRol } = require('../middleware/auth');

// ==========================================
// RUTAS BLINDADAS (Requieren Token y Roles)
// ==========================================

// GET /api/auth/usuarios -> Solo el MASTER puede ver todos los perfiles
router.get('/usuarios', verificarToken, verificarRol(['MASTER']), listarUsuarios);

// POST /api/auth/registro -> Solo el MASTER puede crear nuevos usuarios
router.post('/registro', verificarToken, verificarRol(['MASTER']), registrarUsuario);

module.exports = router;
