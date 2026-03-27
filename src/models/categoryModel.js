const { pool } = require('../config/db');

const Category = {
  async findAll() {
    const [rows] = await pool.execute('SELECT * FROM categories ORDER BY id');
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async findByName(name) {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE name = ?', [name]);
    return rows[0] || null;
  },

  async create({ name, description }) {
    const [result] = await pool.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    return result.insertId;
  },

  async update(id, { name, description }) {
    await pool.execute(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description || null, id]
    );
  },

  async delete(id) {
    await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
  },
};

module.exports = Category;
