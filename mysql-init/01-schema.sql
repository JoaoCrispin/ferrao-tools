SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS ferrao_tools CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ferrao_tools;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(40) NOT NULL UNIQUE,
  nome VARCHAR(80) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(200) NOT NULL,
  marca VARCHAR(80) NOT NULL,
  categoria_slug VARCHAR(40) NOT NULL DEFAULT 'outros',
  preco DECIMAL(10,2) NOT NULL,
  preco_antigo DECIMAL(10,2) NULL,
  estrelas DECIMAL(2,1) DEFAULT 5.0,
  avaliacoes INT DEFAULT 0,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS carrinho (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade INT NOT NULL DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
  UNIQUE KEY unico_usuario_produto (usuario_id, produto_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS favoritos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  produto_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
  UNIQUE KEY unico_usuario_favorito (usuario_id, produto_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pago',
  endereco_rua VARCHAR(200) NOT NULL,
  endereco_numero VARCHAR(20) NOT NULL,
  endereco_bairro VARCHAR(100) NOT NULL,
  endereco_cidade VARCHAR(100) NOT NULL,
  endereco_estado VARCHAR(2) NOT NULL,
  endereco_cep VARCHAR(9) NOT NULL,
  forma_pagamento VARCHAR(30) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pedido_itens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  produto_id INT NOT NULL,
  produto_nome VARCHAR(200) NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  quantidade INT NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO categorias (slug, nome) VALUES
('martelos', 'Martelos e Marretas'),
('serrotes', 'Serras e Serrotes'),
('chaves', 'Chaves e Alicates'),
('eletricas', 'Ferramentas Eletricas'),
('medicao', 'Medicao e Nivel'),
('parafusadeiras', 'Parafusadeiras'),
('organizadores', 'Organizadores'),
('epi', 'EPI e Seguranca');

INSERT INTO produtos (nome, marca, categoria_slug, preco, preco_antigo, estrelas, avaliacoes) VALUES
('Martelo Cabo Fibra de Vidro 27mm 570g', 'Tramontina', 'martelos', 89.90, 112.00, 5.0, 312),
('Serrote Manual Cabo Plastico 22pol - Dente Endurecido', 'Starrett', 'serrotes', 134.90, NULL, 5.0, 187),
('Jogo de Chaves Combinadas 8 a 22mm - 8 Pecas', 'Vonder', 'chaves', 119.90, 139.90, 4.0, 94),
('Furadeira de Impacto 500W GSB 500 RE - 110V', 'Bosch', 'eletricas', 329.90, NULL, 5.0, 520),
('Trena de Aco 5m x 25mm - Trava Automatica', 'Stanley', 'medicao', 49.90, 62.00, 5.0, 741),
('Parafusadeira/Furadeira 12V sem fio - Kit Completo', 'DeWalt', 'parafusadeiras', 479.90, 689.90, 5.0, 265),
('Caixa de Ferramentas Pro 50cm - 22 Polegadas', 'Tramontina', 'organizadores', 189.90, NULL, 4.0, 143),
('Kit EPI Basico - Capacete + Oculos + Luva + Protetor', '3M', 'epi', 159.90, NULL, 5.0, 88);
