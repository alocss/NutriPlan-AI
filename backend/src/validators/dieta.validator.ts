import { z } from 'zod';

export const gerarDietaSchema = z.object({
  pacienteId: z.string().cuid(),
  metaId: z.string().cuid(),
  alimentos: z.array(z.object({
    nome: z.string(),
    categoria: z.string(),
    tipo: z.enum(['PREFERIDO', 'RESTRITO']),
    tacoId: z.string().cuid().optional(),
  })).optional().default([]),
  preferencias: z.string().optional(),
  restricoes: z.string().optional(),
});

export type GerarDietaDto = z.infer<typeof gerarDietaSchema>;
