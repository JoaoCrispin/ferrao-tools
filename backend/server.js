require('dotenv').config();
const express = require('express');
const cors = require('cors');

const rotasAuth = require('./routes/auth');
const rotasProdutos = require('./routes/produtos');
const rotasCarrinho = require('./routes/carrinho');
const rotasFavoritos = require('./routes/favoritos');
const rotasPedidos = require('./routes/pedidos');
const rotasAdmin = require('./routes/admin');

const app = express();
const PORTA = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

app.get('/api/saude', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API Ferrao Tools rodando!' });
});

app.use('/api/auth', rotasAuth);
app.use('/api/produtos', rotasProdutos);
app.use('/api/carrinho', rotasCarrinho);
app.use('/api/favoritos', rotasFavoritos);
app.use('/api/pedidos', rotasPedidos);
app.use('/api/admin', rotasAdmin);

app.listen(PORTA, () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
});
