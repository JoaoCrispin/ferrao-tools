// ========================================================
// Rotas de pedidos: /api/pedidos
// Finaliza a compra (checkout) e lista o histórico do usuário
// ========================================================

const express = require('express');
const pool = require('../db/conexao');
const verificarLogin = require('../middleware-auth');

const router = express.Router();
router.use(verificarLogin);

// Finaliza a compra: lê o carrinho do usuário, cria o pedido,
// copia os itens, calcula o total e esvazia o carrinho.
router.post('/', async (req, res) => {
  const conexao = await pool.getConnection();
  try {
    const { rua, numero, bairro, cidade, estado, cep, forma_pagamento } = req.body;

    if (!rua || !numero || !bairro || !cidade || !estado || !cep || !forma_pagamento) {
      conexao.release();
      return res.status(400).json({ erro: 'Preencha o endereço completo e a forma de pagamento.' });
    }

    const [itensCarrinho] = await conexao.query(
      `SELECT c.produto_id, c.quantidade, p.nome, p.preco
       FROM carrinho c
       JOIN produtos p ON p.id = c.produto_id
       WHERE c.usuario_id = ?`,
      [req.usuario.id]
    );

    if (itensCarrinho.length === 0) {
      conexao.release();
      return res.status(400).json({ erro: 'Seu carrinho está vazio.' });
    }

    const total = itensCarrinho.reduce(
      (soma, item) => soma + Number(item.preco) * item.quantidade,
      0
    );

    await conexao.beginTransaction();

    const [resultadoPedido] = await conexao.query(
      `INSERT INTO pedidos
        (usuario_id, total, endereco_rua, endereco_numero, endereco_bairro,
         endereco_cidade, endereco_estado, endereco_cep, forma_pagamento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.usuario.id, total, rua, numero, bairro, cidade, estado, cep, forma_pagamento]
    );
    const pedidoId = resultadoPedido.insertId;

    for (const item of itensCarrinho) {
      await conexao.query(
        `INSERT INTO pedido_itens (pedido_id, produto_id, produto_nome, preco_unitario, quantidade)
         VALUES (?, ?, ?, ?, ?)`,
        [pedidoId, item.produto_id, item.nome, item.preco, item.quantidade]
      );
    }

    await conexao.query('DELETE FROM carrinho WHERE usuario_id = ?', [req.usuario.id]);

    await conexao.commit();
    conexao.release();

    res.status(201).json({
      mensagem: 'Pedido realizado com sucesso!',
      pedido_id: pedidoId,
      total,
    });
  } catch (erro) {
    await conexao.rollback();
    conexao.release();
    console.error('Erro ao finalizar pedido:', erro);
    res.status(500).json({ erro: 'Erro interno ao finalizar o pedido.' });
  }
});

// Lista o histórico de pedidos do usuário logado
router.get('/', async (req, res) => {
  try {
    const [pedidos] = await pool.query(
      `SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY criado_em DESC`,
      [req.usuario.id]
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
    console.error('Erro ao buscar pedidos:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar pedidos.' });
  }
});

module.exports = router;
