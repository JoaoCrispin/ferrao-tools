require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function criarAdmin() {
  const conexao = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  const senhaHash = await bcrypt.hash('admin123', 10);

  await conexao.query(
    `INSERT INTO usuarios (nome, email, senha_hash, is_admin)
     VALUES ('Admin', 'admin@ferraotools.com', ?, TRUE)
     ON DUPLICATE KEY UPDATE is_admin = TRUE`,
    [senhaHash]
  );

  console.log('Admin criado: admin@ferraotools.com / admin123');
  await conexao.end();
}

criarAdmin().catch(console.error);
