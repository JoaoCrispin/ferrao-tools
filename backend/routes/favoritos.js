// ========================================================
// Rotas de favoritos: /api/favoritos
// Todas exigem login (usam o middleware verificarLogin)
// ========================================================

const express = require('express');
const pool = require('../db/conexao');
const verificarLogin = require('../middleware-auth');

const router = express.Router();
router.use(verificarLogin);

// Lista os favoritos do usuário logado
router.get('/', async (req, res) => {
  try {
    const [favoritos] = await pool.query(
      `SELECT f.id, p.id AS produto_id, p.nome, p.marca, p.preco, p.categoria_slug
       FROM favoritos f
       JOIN produtos p ON p.id = f.produto_id
       WHERE f.usuario_id = ?`,
      [req.usuario.id]
    );
    res.json(favoritos);
  } catch (erro) {
    console.error('Erro ao buscar favoritos:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar favoritos.' });
  }
});

// Adiciona um produto aos favoritos
router.post('/', async (req, res) => {
  try {
    const { produto_id } = req.body;
    if (!produto_id) {
      return res.status(400).json({ erro: 'Informe o produto.' });
    }

    await pool.query(
      `INSERT INTO favoritos (usuario_id, produto_id)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE id = id`,
      [req.usuario.id, produto_id]
    );

    res.status(201).json({ mensagem: 'Produto adicionado aos favoritos!' });
  } catch (erro) {
    console.error('Erro ao adicionar favorito:', erro);
    res.status(500).json({ erro: 'Erro interno ao adicionar favorito.' });
  }
});

// Remove um produto dos favoritos
router.delete('/:produtoId', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM favoritos WHERE produto_id = ? AND usuario_id = ?',
      [req.params.produtoId, req.usuario.id]
    );
    res.json({ mensagem: 'Removido dos favoritos.' });
  } catch (erro) {
    console.error('Erro ao remover favorito:', erro);
    res.status(500).json({ erro: 'Erro interno ao remover favorito.' });
  }
});

module.exports = router;
