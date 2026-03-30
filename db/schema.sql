-- ============================================================
-- PetFinder Database Schema
-- Ejecutar: mysql -u root -p < db/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS petfinder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE petfinder;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone       VARCHAR(20),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de mascotas
CREATE TABLE IF NOT EXISTS pets (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  status        ENUM('lost','found','adoption') NOT NULL DEFAULT 'lost',
  animal_type   VARCHAR(50) NOT NULL,
  name          VARCHAR(100),
  breed         VARCHAR(100),
  color         VARCHAR(100),
  description   TEXT,
  special_notes TEXT,
  image_url     VARCHAR(255),
  lat           DECIMAL(10, 7),
  lng           DECIMAL(10, 7),
  location_name VARCHAR(255),
  contact_info  VARCHAR(255),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE shelters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  departamento VARCHAR(100) NOT NULL,
  location_name VARCHAR(100) NOT NULL,
  address VARCHAR(200),
  contact_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
