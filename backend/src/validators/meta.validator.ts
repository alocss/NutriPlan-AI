import { z } from 'zod';

export const metaObjectSchema = z.object({
  pacienteId: z.string().cuid(),
  caloriasTotal: z.number().int().min(500).max(10000),
  carbPct: z.number().min(0).max(100),
  protPct: z.number().min(0).max(100),
  gordPct: z.number().min(0).max(100),
  distribuicaoPorRefeicao: z.record(z.number()).optional(),
});

export const metaSchema = metaObjectSchema.refine(
  (d) => Math.abs(d.carbPct + d.protPct + d.gordPct - 100) < 0.01,
  { message: 'A soma dos macros deve ser 100%', path: ['carbPct'] },
);

export type MetaDto = z.infer<typeof metaSchema>;
