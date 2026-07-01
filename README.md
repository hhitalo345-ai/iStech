# iS Tech — Site Institucional Premium

Site full-stack da **iS Tech** (Cachoeira Alta - GO): assistência técnica, seminovos (iS Select), loja de acessórios com carrinho e frete via CEP, suporte online, planos iS Care, área empresarial, blog, rastreio de reparo, painel admin e **Diagnóstico Inteligente com IA**.

## Stack
- Backend: Python 3.11 + FastAPI + Motor (MongoDB async)
- Frontend: React 19 + Tailwind + shadcn/ui + framer-motion
- Banco: MongoDB 6+
- IA: Claude Sonnet 4.5 (Emergent LLM Key ou Anthropic direto)

## Instalação (Ubuntu 22.04+)

### 1. Pré-requisitos
```bash
sudo apt update && sudo apt install -y python3.11 python3.11-venv nodejs npm mongodb nginx certbot python3-certbot-nginx
sudo systemctl enable --now mongod
npm install -g yarn pm2
```

### 2. Backend
```bash
cd backend
python3.11 -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Configure backend/.env:
# MONGO_URL="mongodb://localhost:27017"
# DB_NAME="istech_db"
# CORS_ORIGINS="https://seudominio.com.br"
# JWT_SECRET="<openssl rand -hex 32>"
# ADMIN_EMAIL="admin@istech.com.br"
# ADMIN_PASSWORD="<senha forte>"
# EMERGENT_LLM_KEY="sk-emergent-..."       (opção A)
# ANTHROPIC_API_KEY="sk-ant-..."            (opção B - independência)

pm2 start "uvicorn server:app --host 0.0.0.0 --port 8001" --name istech-api
```

### 3. Frontend
```bash
cd ../frontend && yarn install
# Editar frontend/.env: REACT_APP_BACKEND_URL=https://seudominio.com.br
yarn build
# Servir build/ com nginx (config abaixo)
```

### 4. Nginx + SSL
```nginx
server {
  listen 443 ssl http2;
  server_name seudominio.com.br;
  root /var/www/istech/frontend/build;
  index index.html;
  location / { try_files $uri /index.html; }
  location /api/ { proxy_pass http://127.0.0.1:8001; proxy_set_header Host $host; }
}
```
```bash
sudo certbot --nginx -d seudominio.com.br
```

### 5. Backup diário
```
0 3 * * * mongodump --db=istech_db --out=/var/backups/mongo/$(date +\%F)
```

## Painel Admin
Acesse `/admin/login` com credenciais do `.env`. Abas: Pedidos, Reparos, Agendamentos, Mensagens, Produtos.

## IA — Independência da Emergent

**Opção B (direto na Anthropic):**
1. Chave em https://console.anthropic.com
2. `.env`: `ANTHROPIC_API_KEY=sk-ant-...`
3. `pip install anthropic`
4. Em `server.py` no `ai_diagnostic`, troque o bloco `LlmChat(...)` por:
```python
from anthropic import AsyncAnthropic
c = AsyncAnthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
r = await c.messages.create(model="claude-sonnet-4-5", max_tokens=1024, system=system,
    messages=[{"role":"user","content":user_msg}])
txt = r.content[0].text
```
Todo o resto (site, loja, admin, banco) NÃO depende da Emergent.

## Migração para outro servidor
1. `mongodump` → `mongorestore`
2. Copiar `.env` de backend + frontend
3. Repetir passos 2-4 no novo servidor
4. Atualizar DNS

## Credenciais padrão (trocar!)
- Admin: `admin@istech.com.br` / `istech2026`
- Rastreio demo: `IS-000123`

Código 100% seu. Sem lock-in.
