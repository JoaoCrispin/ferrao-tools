// ========================================================
// Servidor principal — Ferrão Tools Backend
// Este arquivo "liga" as peças: configura o Express,
// conecta as rotas de auth/produtos/carrinho/favoritos.
// ========================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const rotasAuth = require('./routes/auth');
const rotasProdutos = require('./routes/produtos');
const rotasCarrinho = require('./routes/carrinho');
const rotasFavoritos = require('./routes/favoritos');
const rotasPedidos = require('./routes/pedidos');
const rotasAdmin = require('./routes/admin');
const garantirContaAdmin = require('./criar-admin');

const app = express();
const PORTA = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Garante que toda resposta JSON declare UTF-8 explicitamente
// (evita emojis/acentos quebrados no navegador e no painel admin)
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

// Rota simples para verificar se a API está de pé
app.get('/api/saude', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API Ferrão Tools rodando!' });
});

app.use('/api/auth', rotasAuth);
app.use('/api/produtos', rotasProdutos);
app.use('/api/carrinho', rotasCarrinho);
app.use('/api/favoritos', rotasFavoritos);
app.use('/api/pedidos', rotasPedidos);
app.use('/api/admin', rotasAdmin);

app.listen(PORTA, () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
  garantirContaAdmin();
});
