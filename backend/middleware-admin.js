// ========================================================
// Middleware de administrador
// Usa o middleware verificarLogin primeiro, depois confere
// no banco se esse usuário tem is_admin = TRUE.
// Protege as rotas em /api/admin/*
// ========================================================

const pool = require('./db/conexao');

async function verificarAdmin(req, res, next) {
  try {
    const [usuarios] = await pool.query(
      'SELECT is_admin FROM usuarios WHERE id = ?',
      [req.usuario.id]
    );

    if (usuarios.length === 0 || !usuarios[0].is_admin) {
      return res.status(403).json({ erro: 'Acesso restrito a administradores.' });
    }

    next();
  } catch (erro) {
    console.error('Erro ao verificar admin:', erro);
    res.status(500).json({ erro: 'Erro interno ao verificar permissão.' });
  }
}

module.exports = verificarAdmin;
