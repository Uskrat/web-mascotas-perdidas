import express from 'express';
const router = express.Router();
import pool from '../config/db.js';

// Importación de controladores y middlewares
import * as authController from '../controllers/auth.controller.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

// --- Rutas Públicas ---
router.post('/register', authController.register);
router.post('/login',    authController.login);

// --- Rutas Protegidas ---
router.get('/me', authMiddleware, authController.me);

// --- Rutas de Administración ---
router.get('/all-users', authMiddleware, adminMiddleware, authController.getAllUsers);
router.post('/create-worker', authMiddleware, adminMiddleware, authController.createWorkerByAdmin);

router.put('/users/:id', authMiddleware, adminMiddleware, authController.updateUser);
router.delete('/users/:id', authMiddleware, adminMiddleware, authController.deleteUser);

router.get('/workers', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, shelter_id FROM users WHERE role IN ("shelter_worker", "admin") ORDER BY name ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Error en GET /workers:', err);
    res.status(500).json({ message: 'Error al obtener la lista de trabajadores.' });
  }
});

export default router;