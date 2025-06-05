import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserModel from '../models/UserModel.js';
import RoleModel from '../models/RoleModel.js';
import JWT_SECRET from '../config/jwtConfig.js';
import { db } from '../database/databaseSetup.js'; // Import the actual db instance

// Replace placeholder model methods with actual database operations
// For UserModel
UserModel.findByUsername = async (username) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT users.*, roles.name as role_name
      FROM users
      JOIN roles ON users.role_id = roles.id
      WHERE users.username = ?
    `;
    db.get(sql, [username], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

UserModel.findById = async (id) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT users.*, roles.name as role_name
      FROM users
      JOIN roles ON users.role_id = roles.id
      WHERE users.id = ?
    `;
    db.get(sql, [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

UserModel.create = async (username, passwordHash, roleId) => {
  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO users (username, password_hash, role_id) VALUES (?, ?, ?)';
    db.run(sql, [username, passwordHash, roleId], function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
};

// For RoleModel
RoleModel.findByName = async (name) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM roles WHERE name = ?';
    db.get(sql, [name], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const register = async (req, res) => {
  const { username, password, role_name = 'viewer' } = req.body; // Default role to 'viewer'

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    const existingUser = await UserModel.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists.' });
    }

    const role = await RoleModel.findByName(role_name);
    if (!role) {
      return res.status(400).json({ message: `Role '${role_name}' does not exist.` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUserIde = await UserModel.create(username, hashedPassword, role.id);

    res.status(201).json({ message: 'User registered successfully.', userId: newUserIde });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    const user = await UserModel.findByUsername(username);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials: User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials: Password incorrect.' });
    }

    const tokenPayload = {
      id: user.id,
      username: user.username,
      role: user.role_name, // Assuming role_name is fetched by findByUsername
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '1h' }); // Token expires in 1 hour

    res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role_name,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
};

export { register, login };
