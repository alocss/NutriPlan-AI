import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const alimentoTacoController = {
  async listar(req: Request, res: Response) {
    const { search, categoria } = req.query;

    const alimentos = await prisma.alimentoTaco.findMany({
      where: {
        ...(search ? { nome: { contains: String(search), mode: 'insensitive' } } : {}),
        ...(categoria ? { categoria: String(categoria) } : {}),
      },
      orderBy: { nome: 'asc' },
    });

    res.json(alimentos);
  },
};
