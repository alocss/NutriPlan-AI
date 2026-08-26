import { Router } from 'express';
import { exportarController } from '../controllers/exportar.controller';
import { authenticate } from '../middleware/auth';

export const exportarRoutes = Router();
exportarRoutes.use(authenticate);

exportarRoutes.get('/pdf/:id', exportarController.exportarPDF);
