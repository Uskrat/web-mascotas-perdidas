import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// 1. Configuración necesaria para usar __dirname en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 2. Importación de Rutas (IMPORTANTE: siempre con .js al final)
import authRoutes from './routes/auth.routes.js';
import petsRoutes from './routes/pets.routes.js';
import shelterRoutes from './routes/shelters.routes.js';

const app = express();
const PORT = process.env.PORT || 4000;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({ 
  origin: 'http://localhost:5173', 
  credentials: true 
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir imágenes subidas estáticamente (con la nueva definición de __dirname)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Rutas ────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/shelters', shelterRoutes);

// Health check para pruebas rápidas
app.get('/api/health', (_req, res) => res.json({ status: 'ok', message: 'Servidor PetFinder Activo' }));

// ── Manejo de errores global (Para evitar el Error 500 sin info) ──
app.use((err, req, res, next) => {
  console.error('❌ Error no controlado:', err.stack);
  res.status(500).json({ message: 'Algo salió mal en el servidor.' });
});

// ── Arranque ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server corriendo en http://localhost:${PORT}`);
  console.log(`🚀 Modo ES Modules activo`);
});