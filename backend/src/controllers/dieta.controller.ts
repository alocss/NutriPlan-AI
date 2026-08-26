import { Request, Response } from 'express';
import { DietaService } from '../services/dieta.service';
import { gerarDietaSchema } from '../validators/dieta.validator';

const dietaService = new DietaService();

export const dietaController = {
  async gerar(req: Request, res: Response) {
    const data = gerarDietaSchema.parse(req.body);
    const nutricionistaId = req.nutricionista!.id;
    const result = await dietaService.gerar(data, nutricionistaId);
    res.status(201).json(result);
  },

  async buscar(req: Request, res: Response) {
    const { id } = req.params;
    const nutricionistaId = req.nutricionista!.id;
    const plano = await dietaService.buscarPorId(id, nutricionistaId);
    res.json(plano);
  },

  async listarPorPaciente(req: Request, res: Response) {
    const { pacienteId } = req.params;
    const nutricionistaId = req.nutricionista!.id;
    const planos = await dietaService.listarPorPaciente(pacienteId, nutricionistaId);
    res.json(planos);
  },
};
