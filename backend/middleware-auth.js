const jwt = require('jsonwebtoken');

function verificarLogin(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Voce precisa estar logado.' });
  }

  const token = cabecalho.split(' ')[1];

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = dados;
    next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Sessao expirada, faca login novamente.' });
  }
}

module.exports = verificarLogin;
