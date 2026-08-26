import { Router } from 'express';
import { dietaController } from '../controllers/dieta.controller';
import { authenticate } from '../middleware/auth';

export const dietaRoutes = Router();
dietaRoutes.use(authenticate);

dietaRoutes.post('/', dietaController.gerar);
dietaRoutes.get('/paciente/:pacienteId', dietaController.listarPorPaciente);
dietaRoutes.get('/:id', dietaController.buscar);
