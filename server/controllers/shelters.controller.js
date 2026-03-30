import pool from '../config/db.js';

// 1. OBTENER TODOS LOS REFUGIOS (Con sus sedes agrupadas)
// Esta es la función que usa tu Admin y tu Home
export const getAllShelters = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, 
             sl.id as loc_id, 
             sl.departamento as loc_dept, 
             sl.location_name as loc_city, 
             sl.address as loc_addr,
             sl.contact_phone as loc_phone
      FROM shelters s
      LEFT JOIN shelter_locations sl ON s.id = sl.shelter_id
      ORDER BY s.name ASC
    `);

    // Lógica de agrupación (Reduce) para no repetir el refugio
    const shelters = rows.reduce((acc, row) => {
      const { loc_id, loc_dept, loc_city, loc_addr, loc_phone, ...shelterData } = row;
      
      let shelter = acc.find(item => item.id === shelterData.id);
      
      if (!shelter) {
        shelter = { ...shelterData, locations: [] };
        acc.push(shelter);
      }
      
      if (loc_id) {
        shelter.locations.push({ 
          id: loc_id, 
          departamento: loc_dept, 
          location_name: loc_city, 
          address: loc_addr,
          contact_phone: loc_phone 
        });
      }
      return acc;
    }, []);

    res.json(shelters);
  } catch (err) {
    console.error("Error en getAllShelters:", err);
    res.status(500).json({ message: "Error al obtener refugios y sus sedes." });
  }
};

export const getShelterById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM shelters WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Refugio no encontrado" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener el refugio" });
  }
};

export const getShelterLocations = async (req, res) => {
  const { id } = req.params; // id del refugio
  try {
    const [rows] = await pool.execute('SELECT * FROM shelter_locations WHERE shelter_id = ?', [id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener sedes" });
  }
};

export const createShelter = async (req, res) => {
  // Ya no extraemos departamento ni location_name porque el front no los envía
  const { name, description, contact_phone } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    // La consulta SQL ahora es más corta
    const [result] = await pool.execute(
      'INSERT INTO shelters (name, description, contact_phone, image_url) VALUES (?, ?, ?, ?)',
      [name, description, contact_phone, image_url]
    );

    res.status(201).json({ 
      id: result.insertId, 
      message: "Organización creada. Recuerda añadir sucursales ahora." 
    });
  } catch (err) {
    console.error("❌ Error al crear refugio:", err);
    res.status(500).json({ message: "Error interno al guardar la organización" });
  }
};

// 3. AÑADIR UNA SEDE A UN REFUGIO EXISTENTE
export const addLocation = async (req, res) => {
  const { id } = req.params; // ID del refugio padre
  const { departamento, location_name, address, contact_phone } = req.body;
  
  try {
    await pool.query(
      `INSERT INTO shelter_locations (shelter_id, departamento, location_name, address, contact_phone) 
       VALUES (?, ?, ?, ?, ?)`,
      [id, departamento, location_name, address, contact_phone]
    );
    res.status(201).json({ message: "Sede añadida correctamente" });
  } catch (err) {
    console.error("Error en addLocation:", err);
    res.status(500).json({ message: "Error al insertar la sede en la base de datos." });
  }
};

// 4. ELIMINAR REFUGIO (Por si lo necesitas para el Admin)
export const deleteShelter = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM shelters WHERE id = ?', [id]);
    res.json({ message: "Refugio eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ message: "Error al eliminar refugio" });
  }
};

export const updateShelter = async (req, res) => {
  const { id } = req.params;
  const { name, description, contact_phone, address } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    let sql;
    let params;

    if (image_url) {
      // Caso 1: Se subió una nueva imagen
      sql = `UPDATE shelters 
             SET name = ?, description = ?, contact_phone = ?, address = ?, image_url = ? 
             WHERE id = ?`;
      params = [name, description, contact_phone, address, image_url, id];
    } else {
      // Caso 2: No hay imagen nueva, mantenemos la anterior
      sql = `UPDATE shelters 
             SET name = ?, description = ?, contact_phone = ?, address = ? 
             WHERE id = ?`;
      params = [name, description, contact_phone, address, id];
    }

    // Usamos .execute en lugar de .query para mayor compatibilidad con MariaDB y placeholders
    await pool.execute(sql, params);

    res.json({ message: "Refugio actualizado correctamente" });
  } catch (err) {
    console.error("❌ Error en SQL:", err.sql); // Esto te dirá exactamente qué falló
    console.error("❌ Mensaje:", err.message);
    res.status(500).json({ message: "Error al actualizar el refugio" });
  }
};

export const updateLocation = async (req, res) => {
  const { locationId } = req.params;
  const { name, address, phone } = req.body;
  try {
    await pool.execute(
      'UPDATE shelter_locations SET name = ?, address = ?, phone = ? WHERE id = ?',
      [name, address, phone, locationId]
    );
    res.json({ message: "Sede actualizada" });
  } catch (err) {
    res.status(500).json({ message: "Error al actualizar sede" });
  }
};

export const deleteLocation = async (req, res) => {
  const { locationId } = req.params;
  try {
    await pool.execute('DELETE FROM shelter_locations WHERE id = ?', [locationId]);
    res.json({ message: "Sede eliminada correctamente" });
  } catch (err) {
    res.status(500).json({ message: "Error al eliminar sede" });
  }
};