# 🐾 PetFinder — Plataforma de Mascotas

## Requisitos
- Node.js >= 18
- MySQL >= 8

## Instalación rápida

```bash
# 1. Instalar dependencias (raíz, client y server)
npm run install:all

# 2. Configurar base de datos
#    Abrir MySQL y ejecutar:
mysql -u root -p < db/schema.sql

# 3. Configurar variables de entorno
cp server/.env.example server/.env
#    Editar server/.env con tus credenciales MySQL

# 4. Arrancar todo (client + server en paralelo)
npm run dev
```

## URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

## Scripts individuales
```bash
npm run dev:client   # Solo React
npm run dev:server   # Solo Express
```
