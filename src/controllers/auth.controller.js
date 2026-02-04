const pool = require('../config/db');
const bcrypt = require('bcrypt');

const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validaciones básicas
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email y password son obligatorios',
      });
    }

    // 2. Verificar si el usuario ya existe
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'El usuario ya existe',
      });
    }

    // 3. Hashear password
    const passwordHash = await bcrypt.hash(password, 10);

    // 4. Insertar usuario
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
      [email, passwordHash]
    );

    // 5. Respuesta
    return res.status(201).json({
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Error interno del servidor',
    });
  }
};

const jwt = require('jsonwebtoken');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email y password son obligatorios',
      });
    }

    const result = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
      });
    }

    const user = result.rows[0];

    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
      });
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Error interno del servidor',
    });
  }
};


module.exports = {
  register,
  login,
};
