import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js'; // IMPORTANTE: El .js es obligatorio

const JWT_SECRET  = process.env.JWT_SECRET || 'petfinder_secret';
const JWT_EXPIRES = '7d';

// ── REGISTRO ──
export const register = async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Nombre, email y contraseña son requeridos.' });

  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length > 0)
      return res.status(409).json({ message: 'El email ya está registrado.' });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, phone) VALUES (?, ?, ?, ?)',
      [name, email, hash, phone || null]
    );

    const token = jwt.sign({ id: result.insertId, name, email }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    res.status(201).json({ token, user: { id: result.insertId, name, email, phone } });
  } catch (err) {
    console.error('register error:', err);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ── LOGIN ──
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email y contraseña son requeridos.' });

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0)
      return res.status(401).json({ message: 'Credenciales inválidas.' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match)
      return res.status(401).json({ message: 'Credenciales inválidas.' });

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role, shelter_id: user.shelter_id }, 
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );
    
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, shelter_id: user.shelter_id } }); 
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ── OBTENER PERFIL (ME) ──
export const me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, role, shelter_id, created_at FROM users WHERE id = ?', 
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ── CREAR TRABAJADOR (ADMIN) ──
export const createWorkerByAdmin = async (req, res) => {
  const { name, email, password, phone, role, shelter_id } = req.body;
  
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Faltan datos obligatorios.' });
  }

  if (!['admin', 'shelter_worker', 'user'].includes(role)) {
    return res.status(400).json({ message: 'Rol inválido.' });
  }

  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length > 0) return res.status(409).json({ message: 'El email ya está registrado.' });

    const hash = await bcrypt.hash(password, 10);
    
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, phone, role, shelter_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hash, phone || null, role, shelter_id || null]
    );

    res.status(201).json({ 
      message: 'Cuenta creada con éxito', 
      user: { id: result.insertId, name, email, role, shelter_id } 
    });
  } catch (err) {
    console.error('createWorker error:', err);
    res.status(500).json({ message: 'Error al crear la cuenta de trabajador.' });
  }
};

// ── LISTAR TODOS LOS USUARIOS ──
export const getAllUsers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, shelter_id FROM users ORDER BY role ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Error en getAllUsers:', err);
    res.status(500).json({ message: 'Error interno al obtener usuarios' });
  }
};

// ── ELIMINAR USUARIO ──
export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({ message: "No puedes eliminar tu propia cuenta." });
    }
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al eliminar usuario" });
  }
};

// ── ACTUALIZAR USUARIO ──
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, role, shelter_id } = req.body;
  try {
    await pool.query(
      'UPDATE users SET name = ?, role = ?, shelter_id = ? WHERE id = ?',
      [name, role, shelter_id || null, id]
    );
    res.json({ message: "Usuario actualizado con éxito" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar usuario" });
  }
};