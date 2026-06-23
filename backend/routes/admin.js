// ========================================================
// Rotas administrativas: /api/admin/*
// Exigem login E ser administrador (is_admin = TRUE)
// CRUD completo de produtos + visão geral de pedidos
// ========================================================

const express = require('express');
const pool = require('../db/conexao');
const verificarLogin = require('../middleware-auth');
const verificarAdmin = require('../middleware-admin');

const router = express.Router();
router.use(verificarLogin);
router.use(verificarAdmin);

// ---------- CRUD DE PRODUTOS ----------

// Listar todos os produtos (admin vê tudo, igual a loja)
router.get('/produtos', async (req, res) => {
  try {
    const [produtos] = await pool.query('SELECT * FROM produtos ORDER BY id DESC');
    res.json(produtos);
  } catch (erro) {
    console.error('Erro ao listar produtos:', erro);
    res.status(500).json({ erro: 'Erro interno ao listar produtos.' });
  }
});

// Cadastrar novo produto
router.post('/produtos', async (req, res) => {
  try {
    const { nome, marca, categoria_slug, preco, preco_antigo, estrelas, avaliacoes } = req.body;

    if (!nome || !marca || !preco) {
      return res.status(400).json({ erro: 'Nome, marca e preco sao obrigatorios.' });
    }

    const [resultado] = await pool.query(
      `INSERT INTO produtos (nome, marca, categoria_slug, preco, preco_antigo, estrelas, avaliacoes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nome, marca, categoria_slug || 'outros', preco, preco_antigo || null, estrelas || 5.0, avaliacoes || 0]
    );

    res.status(201).json({ mensagem: 'Produto cadastrado!', id: resultado.insertId });
  } catch (erro) {
    console.error('Erro ao cadastrar produto:', erro);
    res.status(500).json({ erro: 'Erro interno ao cadastrar produto.' });
  }
});

// Editar produto existente
router.put('/produtos/:id', async (req, res) => {
  try {
    const { nome, marca, categoria_slug, preco, preco_antigo, estrelas, avaliacoes } = req.body;

    const [resultado] = await pool.query(
      `UPDATE produtos
       SET nome = ?, marca = ?, categoria_slug = ?, preco = ?, preco_antigo = ?, estrelas = ?, avaliacoes = ?
       WHERE id = ?`,
      [nome, marca, categoria_slug || 'outros', preco, preco_antigo || null, estrelas, avaliacoes, req.params.id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    res.json({ mensagem: 'Produto atualizado!' });
  } catch (erro) {
    console.error('Erro ao editar produto:', erro);
    res.status(500).json({ erro: 'Erro interno ao editar produto.' });
  }
});

// Excluir produto
router.delete('/produtos/:id', async (req, res) => {
  try {
    const [resultado] = await pool.query('DELETE FROM produtos WHERE id = ?', [req.params.id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    res.json({ mensagem: 'Produto excluído!' });
  } catch (erro) {
    console.error('Erro ao excluir produto:', erro);
    res.status(500).json({ erro: 'Erro interno ao excluir produto.' });
  }
});

// ---------- VISÃO GERAL DE PEDIDOS ----------

// Lista todos os pedidos de todos os clientes
router.get('/pedidos', async (req, res) => {
  try {
    const [pedidos] = await pool.query(
      `SELECT p.*, u.nome AS cliente_nome, u.email AS cliente_email
       FROM pedidos p
       JOIN usuarios u ON u.id = p.usuario_id
       ORDER BY p.criado_em DESC`
    );

    for (const pedido of pedidos) {
      const [itens] = await pool.query(
        'SELECT * FROM pedido_itens WHERE pedido_id = ?',
        [pedido.id]
      );
      pedido.itens = itens;
    }

    res.json(pedidos);
  } catch (erro) {
    console.error('Erro ao listar pedidos:', erro);
    res.status(500).json({ erro: 'Erro interno ao listar pedidos.' });
  }
});

// ---------- ESTATÍSTICAS RÁPIDAS DO PAINEL ----------
router.get('/estatisticas', async (req, res) => {
  try {
    const [[{ total_produtos }]] = await pool.query('SELECT COUNT(*) AS total_produtos FROM produtos');
    const [[{ total_pedidos }]] = await pool.query('SELECT COUNT(*) AS total_pedidos FROM pedidos');
    const [[{ total_clientes }]] = await pool.query('SELECT COUNT(*) AS total_clientes FROM usuarios WHERE is_admin = FALSE');
    const [[{ faturamento }]] = await pool.query('SELECT COALESCE(SUM(total), 0) AS faturamento FROM pedidos');

    res.json({ total_produtos, total_pedidos, total_clientes, faturamento });
  } catch (erro) {
    console.error('Erro ao buscar estatísticas:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar estatísticas.' });
  }
});

module.exports = router;
