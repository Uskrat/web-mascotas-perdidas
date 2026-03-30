import express from 'express';
const router = express.Router();

// IMPORTANTE: Asegúrate de poner el .js al final de las rutas
import { authMiddleware } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/upload.js';
import * as petsController from '../controllers/pets.controller.js';

router.get('/my-pets', authMiddleware, petsController.getMyPets);
router.get('/', petsController.getPets);
router.get('/:id', petsController.getPetById);
router.post('/', authMiddleware, upload.single('image'), petsController.createPet);
router.put('/:id', authMiddleware, upload.single('image'), petsController.updatePet);
router.delete('/:id', authMiddleware, petsController.deletePet);

export default router;