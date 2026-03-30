import express from 'express';
const router = express.Router();
import * as shelterController from '../controllers/shelters.controller.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/upload.js';

// --- RUTAS DE REFUGIOS ---
router.get('/', shelterController.getAllShelters);
router.post('/', authMiddleware, adminMiddleware, upload.single('image'), shelterController.createShelter);

router.get('/:id', shelterController.getShelterById);   
router.get('/:id/locations', shelterController.getShelterLocations);
router.put('/locations/:locationId', authMiddleware, shelterController.updateLocation);
router.delete('/locations/:locationId', authMiddleware, shelterController.deleteLocation);
router.put('/:id', authMiddleware, adminMiddleware, upload.single('image'), shelterController.updateShelter); // Para guardar cambios
router.delete('/:id', authMiddleware, adminMiddleware, shelterController.deleteShelter);

// Ruta de sedes
router.post('/:id/locations', authMiddleware, shelterController.addLocation);

export default router;