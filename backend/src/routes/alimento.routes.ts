import { Router } from 'express';
import { alimentoController } from '../controllers/alimento.controller';
import { authenticate } from '../middleware/auth';

export const alimentoRoutes = Router();
alimentoRoutes.use(authenticate);

alimentoRoutes.post('/', alimentoController.salvar);
alimentoRoutes.get('/:planoId', alimentoController.listar);
