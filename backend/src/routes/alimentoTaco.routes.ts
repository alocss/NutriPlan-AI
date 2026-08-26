import { Router } from 'express';
import { alimentoTacoController } from '../controllers/alimentoTaco.controller';
import { authenticate } from '../middleware/auth';

export const alimentoTacoRoutes = Router();
alimentoTacoRoutes.use(authenticate);

alimentoTacoRoutes.get('/', alimentoTacoController.listar);
