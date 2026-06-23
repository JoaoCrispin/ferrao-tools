// ========================================================
// Rotas de produtos e categorias
// GET /api/produtos            → lista (aceita ?busca= e ?categoria=)
// GET /api/produtos/categorias → lista as categorias da navegação
// ========================================================

const express = require('express');
const pool = require('../db/conexao');

const router = express.Router();

// Lista produtos do catálogo — com busca e filtro de categoria opcionais
// Exemplos:
//   /api/produtos?busca=martelo
//   /api/produtos?categoria=eletricas
//   /api/produtos?busca=kit&categoria=epi
router.get('/', async (req, res) => {
  try {
    const { busca, categoria } = req.query;

    let sql = 'SELECT * FROM produtos WHERE 1=1';
    const valores = [];

    if (busca) {
      sql += ' AND (nome LIKE ? OR marca LIKE ?)';
      const termo = `%${busca}%`;
      valores.push(termo, termo);
    }

    if (categoria) {
      sql += ' AND categoria_slug = ?';
      valores.push(categoria);
    }

    sql += ' ORDER BY criado_em DESC';

    const [produtos] = await pool.query(sql, valores);
    res.json(produtos);
  } catch (erro) {
    console.error('Erro ao buscar produtos:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar produtos.' });
  }
});

// Lista as categorias usadas na barra de navegação
router.get('/categorias', async (req, res) => {
  try {
    const [categorias] = await pool.query('SELECT * FROM categorias ORDER BY id');
    res.json(categorias);
  } catch (erro) {
    console.error('Erro ao buscar categorias:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar categorias.' });
  }
});

module.exports = router;
