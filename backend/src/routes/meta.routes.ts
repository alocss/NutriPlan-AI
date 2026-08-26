import { Router } from 'express';
import { metaController } from '../controllers/meta.controller';
import { authenticate } from '../middleware/auth';

export const metaRoutes = Router();
metaRoutes.use(authenticate);

metaRoutes.post('/', metaController.criar);
metaRoutes.get('/paciente/:pacienteId', metaController.listarPorPaciente);
metaRoutes.get('/:id', metaController.buscar);
metaRoutes.put('/:id', metaController.atualizar);
