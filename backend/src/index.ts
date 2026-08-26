import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth.routes';
import { pacienteRoutes } from './routes/paciente.routes';
import { metaRoutes } from './routes/meta.routes';
import { alimentoRoutes } from './routes/alimento.routes';
import { alimentoTacoRoutes } from './routes/alimentoTaco.routes';
import { dietaRoutes } from './routes/dieta.routes';
import { exportarRoutes } from './routes/exportar.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares globais ───────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
}));

// ── Health check ──────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Rotas ─────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/paciente', pacienteRoutes);
app.use('/api/metas', metaRoutes);
app.use('/api/alimentos', alimentoRoutes);
app.use('/api/alimentos-taco', alimentoTacoRoutes);
app.use('/api/dieta', dietaRoutes);
app.use('/api/exportar', exportarRoutes);

// ── Rota não encontrada ───────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// ── Handler global de erros ───────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`🚀 NutriPlan AI Backend rodando na porta ${PORT}`);
  logger.info(`📋 Ambiente: ${process.env.NODE_ENV}`);
});

export default app;
