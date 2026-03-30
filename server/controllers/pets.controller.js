const pool = require('../config/db');

// ── 1. GET /api/pets (Consulta con LIMIT blindado) ────────────────
// ── 1. GET /api/pets (Consulta Blindada) ──
async function getPets(req, res) {
  const { limit, offset, status, animal_type, departamento } = req.query;

  const cleanLimit = parseInt(limit, 10) || 50;
  const cleanOffset = parseInt(offset, 10) || 0;

  // Usamos backticks (`) para proteger los nombres de las columnas y tablas
  let sql = `
    SELECT p.*, 
           u.name AS owner_name, 
           s.name AS shelter_name, 
           sl.location_name AS shelter_location_name
    FROM \`pets\` p 
    LEFT JOIN \`users\` u ON p.user_id = u.id 
    LEFT JOIN \`shelters\` s ON p.shelter_id = s.id
    LEFT JOIN \`shelter_locations\` sl ON p.location_id = sl.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    if (status === 'lost') {
      sql += " AND (p.status = 'lost' OR p.status = 'shelter_rescue')";
    } else {
      sql += ' AND p.status = ?';
      params.push(status);
    }
  }
  if (animal_type) { sql += ' AND p.animal_type = ?'; params.push(animal_type); }
  if (departamento) { sql += ' AND p.departamento = ?'; params.push(departamento); }

  // IMPORTANTE: LIMIT sin comillas
  sql += ` ORDER BY p.created_at DESC LIMIT ${cleanLimit} OFFSET ${cleanOffset}`;

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('❌ [LOG_SISTEMA]: Error en GET_PETS:', err.message);
    res.status(500).json({ message: 'Error en consulta GET' });
  }
}

async function createPet(req, res) {
  const { 
    status, animal_type, name, breed, color, 
    description, special_notes, lat, lng, 
    departamento, location_name, contact_info, shelter_id, location_id 
  } = req.body;

  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    // 1. Preparamos un objeto con los nombres EXACTOS de tus columnas en la DB
    // Esto evita errores de orden o de comas.
    const petData = {
      user_id: req.user.id,
      shelter_id: shelter_id || null,
      status: status || 'lost',
      animal_type: animal_type,
      name: name || null,
      breed: breed || null,
      color: color || null,
      description: description || null,
      special_notes: special_notes || null,
      image_url: image_url,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      departamento: departamento || null,
      location_name: location_name || null,
      contact_info: contact_info || null,
      location_id: location_id && location_id !== '' ? parseInt(location_id, 10) : null
    };

    // 2. Si hay sede, actualizamos el departamento desde la sede
    if (petData.location_id) {
      const [loc] = await pool.query('SELECT departamento FROM shelter_locations WHERE id = ?', [petData.location_id]);
      if (loc.length > 0) petData.departamento = loc[0].departamento;
    }

    // 3. LA MAGIA: "SET ?" mapea automáticamente el objeto a las columnas de la tabla.
    // Esto elimina cualquier error de sintaxis manual.
    const [result] = await pool.query('INSERT INTO pets SET ?', [petData]);

    res.status(201).json({ 
      id: result.insertId, 
      message: "¡Mascota creada con éxito usando mapeo directo!" 
    });

  } catch (err) {
    console.error('❌ [LOG_SISTEMA]: Error crítico en CREATE_PET:', err.message);
    res.status(500).json({ 
      message: 'Error al guardar la mascota.', 
      error: err.message 
    });
  }
}
// ── 3. GET /api/pets/:id ─────────────────────────────────────────
async function getPetById(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, 
              u.name AS owner_name, u.phone AS owner_phone, u.email AS owner_email,
              s.name AS shelter_name, s.image_url AS shelter_logo,
              sl.location_name AS shelter_location_name,
              sl.address AS shelter_location_address
       FROM pets p 
       LEFT JOIN users u ON p.user_id = u.id 
       LEFT JOIN shelters s ON p.shelter_id = s.id
       LEFT JOIN shelter_locations sl ON p.location_id = sl.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'No encontrada.' });
    res.json(rows[0]);
  } catch (err) {
    console.error('❌ [LOG_SISTEMA_PETS]: Error en GET_BY_ID:', err.message);
    res.status(500).json({ message: 'Error al obtener detalle.' });
  }
}

// ── 4. UPDATE /api/pets/:id ──────────────────────────────────────
async function updatePet(req, res) {
  const petId = req.params.id;
  try {
    const [rows] = await pool.query('SELECT * FROM pets WHERE id = ?', [petId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Mascota no encontrada.' });

    const {
      status, animal_type, name, breed, color,
      description, special_notes, lat, lng,
      departamento, location_name, contact_info, location_id
    } = req.body;

    const image_url = req.file ? `/uploads/${req.file.filename}` : rows[0].image_url;

    await pool.query(
      `UPDATE pets SET 
        status=?, animal_type=?, name=?, breed=?, color=?, description=?,
        special_notes=?, image_url=?, lat=?, lng=?, departamento=?, 
        location_name=?, contact_info=?, location_id=? 
       WHERE id=?`,
      [
        status, animal_type, name || null, breed || null, color || null,
        description || null, special_notes || null, image_url,
        lat ? parseFloat(lat) : null, lng ? parseFloat(lng) : null,
        departamento || null, location_name || null, contact_info || null, 
        location_id || null, petId
      ]
    );
    res.json({ message: 'Actualizado correctamente.' });
  } catch (err) {
    console.error('❌ [LOG_SISTEMA_PETS]: Error en UPDATE_PET:', err.message);
    res.status(500).json({ message: 'Error al actualizar.' });
  }
}

// ── 5. DELETE /api/pets/:id ──────────────────────────────────────
async function deletePet(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM pets WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'No encontrada.' });

    await pool.query('DELETE FROM pets WHERE id = ?', [req.params.id]);
    res.json({ message: 'Eliminado con éxito.' });
  } catch (err) {
    console.error('❌ [LOG_SISTEMA_PETS]: Error en DELETE_PET:', err.message);
    res.status(500).json({ message: 'Error al eliminar.' });
  }
}

// ── 6. GET /api/pets/my-pets ─────────────────────────────────────
async function getMyPets(req, res) {
  try {
    if (!req.user?.id) return res.status(401).json({ message: 'No autorizado' });

    const [rows] = await pool.query(
      `SELECT p.*, 
              s.name AS shelter_name,
              sl.location_name AS shelter_location_name
       FROM pets p 
       LEFT JOIN shelters s ON p.shelter_id = s.id 
       LEFT JOIN shelter_locations sl ON p.location_id = sl.id
       WHERE p.user_id = ? 
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('❌ [LOG_SISTEMA_PETS]: Error en MY_PETS:', err.message);
    res.status(500).json({ message: 'Error en el historial.' });
  }
}

module.exports = { getPets, getPetById, createPet, updatePet, deletePet, getMyPets };