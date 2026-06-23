// ========================================================
// Middleware de autenticação
// Verifica o token enviado pelo navegador (guardado depois
// do login) e descobre QUAL usuário está fazendo a requisição.
// Usado para proteger /api/carrinho e /api/favoritos.
// ========================================================

const jwt = require('jsonwebtoken');

function verificarLogin(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Você precisa estar logado.' });
  }

  const token = cabecalho.split(' ')[1];

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = dados; // disponibiliza { id, nome, email } nas próximas rotas
    next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Sessão expirada, faça login novamente.' });
  }
}

module.exports = verificarLogin;
