# Ferrão Tools — Loja de Ferramentas

Site completo com frontend, backend (API) e banco de dados, orquestrados via Docker Compose.

> docker compose down -v
> docker compose up --build

## Estrutura do projeto

```
ferrao-tools/
├── docker-compose.yml      ← orquestra os 3 serviços (mysql, backend, nginx)
├── .env                    ← senhas e configurações (NUNCA subir pro GitHub)
├── frontend/
│   ├── index.html          ← o site (loja + carrinho + checkout)
│   └── admin.html          ← painel administrativo (/admin)
├── backend/
│   ├── server.js           ← arquivo principal da API
│   ├── criar-admin.js      ← cria a conta admin na primeira execução
│   ├── middleware-auth.js  ← confere se o usuário está logado
│   ├── middleware-admin.js ← confere se o usuário é administrador
│   ├── routes/              ← rotas: auth, produtos, carrinho, favoritos, pedidos, admin
│   └── db/conexao.js        ← conexão com o MySQL
├── mysql-init/
│   └── 01-schema.sql        ← cria as tabelas e popula os produtos
└── nginx/
    └── default.conf         ← configuração do proxy reverso (inclui rota /admin)
```


