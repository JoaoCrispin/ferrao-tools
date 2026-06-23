# ========================================================
# Dockerfile do Backend (Node.js)
# Define os passos para "empacotar" o backend num container
# ========================================================

FROM node:20-alpine

WORKDIR /app

# Copia primeiro só o package.json para aproveitar o cache do Docker
COPY package.json ./
RUN npm install

# Agora copia o resto do código
COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
