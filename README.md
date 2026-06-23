# Ferrão Tools — Loja de Ferramentas

Site completo com frontend, backend (API) e banco de dados, orquestrados via Docker Compose.

> **Atualizando de uma versão anterior?** Essa versão reforça a configuração
> de UTF-8 do banco em 3 camadas (arquivo de configuração do MySQL, conexão
> do backend, e collation do servidor) para resolver de vez emojis/acentos
> quebrados. Resete o banco antigo. No terminal, dentro da pasta do projeto:
> ```
> docker compose down -v
> docker compose up --build
> ```
> O `-v` apaga os dados antigos para o banco ser recriado do zero, já correto.

## O que você precisa ter instalado

- **Docker Desktop** — baixe em https://www.docker.com/products/docker-desktop
  (já vem com Docker Compose incluso)

## Como rodar

1. Abra um terminal (cmd, PowerShell ou terminal do Mac/Linux) dentro da pasta `ferrao-tools`.

2. O arquivo `.env` já vem preenchido com senhas de exemplo, prontas para uso local.
   Se quiser, pode trocar as senhas dentro dele — só não delete o arquivo.

3. Rode o comando:

   ```
   docker compose up --build
   ```

4. Aguarde até aparecer no terminal algo como `Servidor rodando na porta 3000`.
   A primeira vez demora um pouco mais, porque o Docker baixa as imagens do MySQL e Node.

5. Abra o navegador em:

   ```
   http://localhost
   ```

   (Sem porta no final — o Nginx já está usando a porta 80, que é a padrão do navegador.)

## Usando no dia a dia (depois da primeira vez)

Você **não precisa repetir tudo** toda vez. Só na primeira vez (ou quando o código
mudar) use `--build`. Depois disso, para ligar o projeto, é só:

```
docker compose up
```

E para desligar, `Ctrl + C` no terminal. Seus dados continuam salvos.

## Buscando e filtrando produtos

- Digite na barra de busca do topo e aperte Enter (ou clique na lupa) para
  buscar por nome ou marca.
- Clique em qualquer categoria na barra abaixo do cabeçalho, ou nos blocos
  da seção "Navegue por área", para ver só os produtos daquela categoria.
- Clique em "Limpar filtro ✕" para voltar a ver todos os produtos.
- Qualquer produto cadastrado pelo painel admin aparece automaticamente
  na loja, já na categoria escolhida.

## Painel de Administrador

Acesse **http://localhost/admin** para gerenciar produtos e ver os pedidos.

Login padrão (criado automaticamente na primeira execução):
- **E-mail:** admin@ferraotools.com
- **Senha:** admin123

No painel você pode:
- Ver estatísticas gerais (produtos, pedidos, clientes, faturamento)
- Cadastrar, editar e excluir produtos do catálogo
- Ver todos os pedidos feitos pelos clientes, com endereço e forma de pagamento

**Importante:** troque a senha do admin antes de entregar o projeto — edite as
variáveis `ADMIN_EMAIL` e `ADMIN_SENHA` no arquivo `.env` e rode `docker compose up --build` de novo.

## Comprando como cliente (checkout)

1. Adicione produtos ao carrinho normalmente.
2. Clique no ícone do carrinho 🛒 no topo — vai abrir um resumo dos itens.
3. Clique em **"Finalizar Compra"**.
4. Preencha o endereço de entrega e escolha a forma de pagamento (simulada — nenhum valor é cobrado de verdade).
5. Confirme o pedido. Ele aparece automaticamente no painel admin, na aba "Pedidos".

## Testando se funcionou

- Clique em **"Minha Conta"** no topo do site → escolha **"Cadastre-se"** → crie uma conta de teste.
- Depois, clique em **"Adicionar ao Carrinho"** em qualquer produto.
- O número no ícone do carrinho (🛒) deve aumentar — isso confirma que o produto foi
  realmente salvo no banco de dados, e não só na tela.
- Recarregue a página (F5): se o número do carrinho continuar lá, é sinal de que
  os dados estão persistindo de verdade no MySQL.
- Finalize uma compra de teste e confira se ela aparece em **http://localhost/admin** → aba Pedidos.

## Para parar o projeto

No terminal, pressione `Ctrl + C` e depois rode:

```
docker compose down
```

Se quiser **apagar também os dados salvos** (resetar o banco do zero), rode:

```
docker compose down -v
```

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

## Próximos passos sugeridos (para fechar a rubrica)

- [ ] Configurar HTTPS local com `mkcert` (host customizado, ex: `meuapp.local`)
- [ ] Escrever os testes end-to-end (login, cadastro, CRUD de produtos)
- [ ] Configurar o Husky (pre-commit valida mensagem, pre-push roda os testes)
- [ ] Subir o projeto no GitHub seguindo o GitFlow (main / dev / feature)
