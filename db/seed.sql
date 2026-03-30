USE petfinder;

-- Usuario de prueba (password: test1234)
INSERT INTO users (name, email, password_hash, phone) VALUES
('María García', 'maria@test.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '987654321');

-- Mascotas de prueba
INSERT INTO pets (user_id, status, animal_type, name, breed, color, description, image_url, lat, lng, location_name, contact_info) VALUES
(1, 'lost', 'Perro', 'Rocky', 'Labrador', 'Amarillo', 'Se perdió cerca del parque, lleva collar rojo', NULL, -12.0464, -77.0428, 'Miraflores, Lima', '987654321'),
(1, 'lost', 'Gato', 'Luna', 'Siamés', 'Blanco y gris', 'Gata de 2 años, muy tranquila', NULL, -12.1219, -77.0307, 'San Isidro, Lima', '987654321'),
(1, 'found', 'Perro', NULL, 'Mestizo', 'Negro', 'Encontrado en la calle, sin collar', NULL, -12.0700, -77.0500, 'Barranco, Lima', '987654321');
