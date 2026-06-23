// ========================================================
// Cria a conta de administrador padrão, caso ainda não exista.
// É chamado uma vez quando o servidor (server.js) inicia.
// ========================================================

const bcrypt = require('bcryptjs');
const pool = require('./db/conexao');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ferraotools.com';
const ADMIN_SENHA = process.env.ADMIN_SENHA || 'admin123';

async function garantirContaAdmin() {
  try {
    const [existentes] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [ADMIN_EMAIL]
    );

    if (existentes.length > 0) {
      console.log('Conta admin já existe.');
      return;
    }

    const senhaHash = await bcrypt.hash(ADMIN_SENHA, 10);
    await pool.query(
      'INSERT INTO usuarios (nome, email, senha_hash, is_admin) VALUES (?, ?, ?, TRUE)',
      ['Administrador', ADMIN_EMAIL, senhaHash]
    );

    console.log('Conta admin criada com sucesso!');
    console.log('   E-mail: ' + ADMIN_EMAIL);
    console.log('   Senha:  ' + ADMIN_SENHA);
    console.log('   (Troque essa senha depois de testar — veja o README)');
  } catch (erro) {
    // Se o banco ainda não estiver pronto na primeira tentativa, tenta de novo em 3s
    console.log('Aguardando banco de dados ficar pronto...');
    setTimeout(garantirContaAdmin, 3000);
  }
}

module.exports = garantirContaAdmin;
