const express = require('express');
const pool = require('../db/conexao');
const verificarLogin = require('../middleware-auth');

const router = express.Router();
router.use(verificarLogin);

router.get('/', async (req, res) => {
  try {
    const [itens] = await pool.query(
      `SELECT c.id, c.quantidade, p.id AS produto_id, p.nome, p.marca,
              p.preco, p.categoria_slug
       FROM carrinho c
       JOIN produtos p ON p.id = c.produto_id
       WHERE c.usuario_id = ?`,
      [req.usuario.id]
    );
    res.json(itens);
  } catch (erro) {
    console.error('Erro ao buscar carrinho:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar o carrinho.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { produto_id } = req.body;
    if (!produto_id) {
      return res.status(400).json({ erro: 'Informe o produto.' });
    }

    await pool.query(
      `INSERT INTO carrinho (usuario_id, produto_id, quantidade)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE quantidade = quantidade + 1`,
      [req.usuario.id, produto_id]
    );

    res.status(201).json({ mensagem: 'Produto adicionado ao carrinho!' });
  } catch (erro) {
    console.error('Erro ao adicionar ao carrinho:', erro);
    res.status(500).json({ erro: 'Erro interno ao adicionar ao carrinho.' });
  }
});

router.delete('/:itemId', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM carrinho WHERE id = ? AND usuario_id = ?',
      [req.params.itemId, req.usuario.id]
    );
    res.json({ mensagem: 'Item removido do carrinho.' });
  } catch (erro) {
    console.error('Erro ao remover do carrinho:', erro);
    res.status(500).json({ erro: 'Erro interno ao remover o item.' });
  }
});

module.exports = router;
