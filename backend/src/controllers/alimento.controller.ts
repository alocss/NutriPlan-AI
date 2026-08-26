import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';
import { z } from 'zod';

const alimentoSchema = z.object({
  planoId: z.string().cuid(),
  alimentos: z.array(z.object({
    nome: z.string().min(1),
    categoria: z.string().min(1),
    tipo: z.enum(['PREFERIDO', 'RESTRITO']),
    tacoId: z.string().cuid().optional(),
  })),
});

export const alimentoController = {
  async salvar(req: Request, res: Response) {
    const data = alimentoSchema.parse(req.body);

    // Verifica se o plano existe e pertence ao nutricionista
    const plano = await prisma.planoAlimentar.findFirst({
      where: {
        id: data.planoId,
        paciente: { nutricionistaId: req.nutricionista!.id },
      },
    });
    if (!plano) throw new AppError('Plano não encontrado', 404);

    // Remove alimentos antigos e insere novos
    await prisma.alimentoSelecionado.deleteMany({ where: { planoId: data.planoId } });
    const novos = await prisma.alimentoSelecionado.createMany({
      data: data.alimentos.map((a) => ({ ...a, planoId: data.planoId })),
    });

    res.json({ count: novos.count, mensagem: 'Alimentos salvos com sucesso' });
  },

  async listar(req: Request, res: Response) {
    const { planoId } = req.params;

    const plano = await prisma.planoAlimentar.findFirst({
      where: {
        id: planoId,
        paciente: { nutricionistaId: req.nutricionista!.id },
      },
    });
    if (!plano) throw new AppError('Plano não encontrado', 404);

    const alimentos = await prisma.alimentoSelecionado.findMany({
      where: { planoId },
      orderBy: [{ tipo: 'asc' }, { nome: 'asc' }],
    });
    res.json(alimentos);
  },
};
