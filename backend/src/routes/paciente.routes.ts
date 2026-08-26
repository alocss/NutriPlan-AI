import { Router } from 'express';
import { pacienteController } from '../controllers/paciente.controller';
import { authenticate } from '../middleware/auth';

export const pacienteRoutes = Router();
pacienteRoutes.use(authenticate);

pacienteRoutes.post('/', pacienteController.criar);
pacienteRoutes.get('/', pacienteController.listar);
pacienteRoutes.get('/:id', pacienteController.buscar);
pacienteRoutes.put('/:id', pacienteController.atualizar);
pacienteRoutes.delete('/:id', pacienteController.desativar);
pacienteRoutes.get('/:id/exportar', pacienteController.exportar);
pacienteRoutes.delete('/:id/excluir-definitivo', pacienteController.excluir);
