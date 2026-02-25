# Guia de Deploy - Chapp

## Configuração do Ambiente

### 1. Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```env
# MySQL Database Connection
CHAPP_DB_HOST=seu_host_mysql
CHAPP_DB_PORT=3306
CHAPP_DB_DATABASE=chapp
CHAPP_DB_USER=seu_usuario_mysql
CHAPP_DB_PASSWORD=sua_senha_mysql
```

**Importante:** 
- O arquivo `.env.local` NÃO deve ser commitado no Git
- Use `.env.example` como referência
- As variáveis de ambiente são obrigatórias para o funcionamento do sistema

### 2. Estrutura do Banco de Dados

O sistema utiliza as seguintes tabelas no schema `chapp`:

#### bd_meta_ads
- campanha
- conjunto
- anuncio
- creative_id
- data
- valor_gasto
- impressoes
- alcance
- clicks_no_link
- leads
- downloads
- mensagens_enviadas

#### bd_google_ads
- campanha
- conjunto
- data
- valor_gasto
- impressoes
- alcance
- clicks_no_link
- instalacoes

#### creatives_urls
- creative_id
- url
- type (valores: 'img', 'video', 'carousel')

### 3. Instalação

```bash
# Instalar dependências
npm install
# ou
pnpm install

# Rodar em desenvolvimento
npm run dev
# ou
pnpm dev

# Build para produção
npm run build
# ou
pnpm build

# Rodar em produção
npm start
# ou
pnpm start
```

### 4. Deploy em Servidor

#### Opção 1: Node.js Server

```bash
# 1. Build do projeto
npm run build

# 2. Subir arquivos para o servidor
# - Copie a pasta .next
# - Copie package.json e package-lock.json
# - Copie node_modules (ou rode npm install no servidor)
# - Copie .env.local com as variáveis corretas

# 3. No servidor, rode:
npm start
```

#### Opção 2: PM2 (Recomendado para produção)

```bash
# Instalar PM2
npm install -g pm2

# Iniciar aplicação
pm2 start npm --name "chapp" -- start

# Configurar para iniciar automaticamente
pm2 startup
pm2 save
```

#### Opção 3: Docker

```dockerfile
# Criar Dockerfile na raiz do projeto:
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
# Build e run
docker build -t chapp .
docker run -p 3000:3000 --env-file .env.local chapp
```

### 5. Configurações Importantes

- **Porta padrão:** 3000 (pode ser alterada com `PORT=8080` no .env.local)
- **Node.js:** Versão 18 ou superior recomendada
- **MySQL:** Versão 8.0 ou superior recomendada

### 6. Segurança

- O site está configurado com `robots.txt` e meta tags `noindex` para NÃO aparecer em buscadores
- Certifique-se de que o banco de dados está em uma rede privada ou protegido por firewall
- Use HTTPS em produção
- Considere adicionar autenticação se necessário

### 7. Troubleshooting

**Erro de conexão com MySQL:**
- Verifique se as credenciais estão corretas no .env.local
- Confirme que o MySQL está acessível do servidor
- Verifique o firewall e permissões de rede

**Vídeos não carregam:**
- Certifique-se de que a coluna `type` na tabela `creatives_urls` está preenchida corretamente ('video' para vídeos)
- Verifique se as URLs dos vídeos são acessíveis

**Dados não aparecem:**
- Confirme que as tabelas existem no schema `chapp`
- Verifique se há dados nas tabelas
- Use os logs do console para debug
