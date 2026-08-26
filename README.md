# NutriPlan AI

Aplicação full-stack para geração de planos alimentares personalizados com Claude AI.

## Stack

- **Backend:** Node.js + Express + TypeScript + Prisma + PostgreSQL + JWT
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + React Router v6
- **IA:** Claude (Anthropic) via `@anthropic-ai/sdk`

## Início Rápido (Docker)

```bash
# Copie e configure as variáveis de ambiente
cp backend/.env.example backend/.env
# Edite ANTHROPIC_API_KEY no arquivo .env

# Suba todos os serviços
ANTHROPIC_API_KEY=sk-ant-... docker compose up -d
```

Frontend: http://localhost:3000  
Backend: http://localhost:3001

## Desenvolvimento Local

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edite .env com sua DATABASE_URL e ANTHROPIC_API_KEY
npx prisma migrate dev
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Testes

```bash
cd backend
npm test
```

## Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/auth/registrar | Cadastro de nutricionista |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Dados do usuário autenticado |
| POST | /api/paciente | Criar paciente |
| GET | /api/paciente | Listar pacientes |
| PUT | /api/paciente/:id | Atualizar paciente |
| POST | /api/metas | Salvar metas nutricionais |
| POST | /api/alimentos | Salvar alimentos selecionados |
| POST | /api/dieta | Gerar plano alimentar (Claude AI) |
| GET | /api/dieta/:id | Buscar plano por ID |
| GET | /api/exportar/pdf/:id | Exportar plano em PDF |
