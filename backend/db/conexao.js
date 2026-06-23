// ========================================================
// Conexão com o banco de dados
// Usa um "pool" de conexões, que é mais eficiente do que
// abrir e fechar uma conexão nova para cada requisição.
// ========================================================

const mysql = require('mysql2/promise');

// "charset: utf8mb4" é aplicado durante o handshake inicial da conexão —
// antes de qualquer query rodar. É mais confiável que configurar depois,
// porque elimina qualquer condição de corrida entre a configuração de
// charset e a primeira query feita naquela conexão.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;

module.exports = pool;
