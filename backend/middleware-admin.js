const jwt = require('jsonwebtoken');

function verificarAdmin(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Acesso negado.' });
  }

  const token = cabecalho.split(' ')[1];

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    if (!dados.is_admin) {
      return res.status(403).json({ erro: 'Acesso restrito a administradores.' });
    }
    req.usuario = dados;
    next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Sessao expirada.' });
  }
}

module.exports = verificarAdmin;
