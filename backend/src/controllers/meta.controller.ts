import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';
import { metaSchema, metaObjectSchema } from '../validators/meta.validator';

export const metaController = {
  async criar(req: Request, res: Response) {
    const data = metaSchema.parse(req.body);
    const nutricionistaId = req.nutricionista!.id;

    // Verifica se o paciente pertence ao nutricionista
    const paciente = await prisma.paciente.findFirst({
      where: { id: data.pacienteId, nutricionistaId, ativo: true },
    });
    if (!paciente) throw new AppError('Paciente não encontrado', 404);

    const meta = await prisma.metaNutricional.create({ data });
    res.status(201).json(meta);
  },

  async listarPorPaciente(req: Request, res: Response) {
    const { pacienteId } = req.params;
    const metas = await prisma.metaNutricional.findMany({
      where: { pacienteId },
      orderBy: { criadoEm: 'desc' },
    });
    res.json(metas);
  },

  async buscar(req: Request, res: Response) {
    const { id } = req.params;
    const meta = await prisma.metaNutricional.findUnique({ where: { id } });
    if (!meta) throw new AppError('Meta não encontrada', 404);
    res.json(meta);
  },

  async atualizar(req: Request, res: Response) {
    const { id } = req.params;
    const data = metaObjectSchema.partial().parse(req.body);
    const meta = await prisma.metaNutricional.update({ where: { id }, data });
    res.json(meta);
  },
};
