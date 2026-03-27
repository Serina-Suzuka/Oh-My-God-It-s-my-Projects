const { pool } = require('../config/db');

const Article = {
  async findAll({ page = 1, limit = 10, categoryId, authorId, keyword } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (categoryId) {
      conditions.push('a.category_id = ?');
      params.push(categoryId);
    }
    if (authorId) {
      conditions.push('a.author_id = ?');
      params.push(authorId);
    }
    if (keyword) {
      conditions.push('(a.title LIKE ? OR a.content LIKE ?)');
      const like = `%${keyword}%`;
      params.push(like, like);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM articles a ${where}`;
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    const dataSql = `
      SELECT a.id, a.title, a.cover, a.category_id, a.tags, a.views,
             a.created_at, a.updated_at,
             u.id AS author_id, u.username AS author_name, u.avatar AS author_avatar,
             c.name AS category_name
        FROM articles a
        LEFT JOIN users u      ON a.author_id   = u.id
        LEFT JOIN categories c ON a.category_id  = c.id
        ${where}
        ORDER BY a.created_at DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.execute(dataSql, [...params, String(limit), String(offset)]);

    return { total, page, limit, data: rows };
  },

  async findById(id) {
    const sql = `
      SELECT a.*,
             u.username AS author_name, u.avatar AS author_avatar,
             c.name AS category_name
        FROM articles a
        LEFT JOIN users u      ON a.author_id   = u.id
        LEFT JOIN categories c ON a.category_id  = c.id
       WHERE a.id = ?
    `;
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  async create({ title, content, cover, categoryId, tags, authorId }) {
    const [result] = await pool.execute(
      `INSERT INTO articles (title, content, cover, category_id, tags, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, content, cover || null, categoryId || null, JSON.stringify(tags || []), authorId]
    );
    return result.insertId;
  },

  async update(id, fields) {
    const allowed = ['title', 'content', 'cover', 'category_id', 'tags'];
    const sets = [];
    const params = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        sets.push(`\`${key}\` = ?`);
        params.push(key === 'tags' ? JSON.stringify(fields[key]) : fields[key]);
      }
    }

    if (!sets.length) return;

    params.push(id);
    await pool.execute(`UPDATE articles SET ${sets.join(', ')} WHERE id = ?`, params);
  },

  async incrementViews(id) {
    await pool.execute('UPDATE articles SET views = views + 1 WHERE id = ?', [id]);
  },

  async delete(id) {
    await pool.execute('DELETE FROM articles WHERE id = ?', [id]);
  },
};

module.exports = Article;
