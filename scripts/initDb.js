/**
 * 数据库初始化脚本
 * 用法: npm run db:init
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config();

async function initDatabase() {
  const sqlPath = path.join(__dirname, '..', 'src', 'config', 'init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf-8');

  // 先用不指定 database 的连接来创建数据库
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    console.log('🔄 开始初始化数据库...\n');

    await connection.query(sql);

    console.log('✅ users      表 -> OK');
    console.log('✅ categories  表 -> OK');
    console.log('✅ articles    表 -> OK');
    console.log('\n🎉 数据库初始化完成！');
  } catch (error) {
    console.error('❌ 初始化失败:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

initDatabase();
