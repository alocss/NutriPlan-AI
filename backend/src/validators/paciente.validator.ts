import { z } from 'zod';

export const pacienteSchema = z.object({
  nome: z.string().min(2, 'Nome muito curto').max(150),
  idade: z.number().int().min(1).max(120),
  sexo: z.enum(['M', 'F']),
  altura: z.number().min(50).max(250),   // cm
  peso: z.number().min(1).max(500),      // kg
  nivelAtividade: z.enum([
    'SEDENTARIO', 'LEVE', 'MODERADO', 'ATIVO', 'MUITO_ATIVO',
  ]),
  objetivo: z.enum([
    'EMAGRECIMENTO', 'HIPERTROFIA', 'MANUTENCAO', 'SAUDE_GERAL', 'PERFORMANCE',
  ]),
  condicoesMedicas: z.string().optional(),
  consentimentoLgpd: z.literal(true, {
    errorMap: () => ({ message: 'Confirme que possui autorização do paciente para tratar estes dados (LGPD).' }),
  }),
});

export type PacienteDto = z.infer<typeof pacienteSchema>;
