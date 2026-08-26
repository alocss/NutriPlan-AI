import prisma from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';
import { ClaudeService } from './claude.service';
import { GerarDietaDto } from '../validators/dieta.validator';

const claudeService = new ClaudeService();

export class DietaService {
  async gerar(data: GerarDietaDto, nutricionistaId: string) {
    // Busca paciente verificando ownership
    const paciente = await prisma.paciente.findFirst({
      where: { id: data.pacienteId, nutricionistaId, ativo: true },
    });
    if (!paciente) throw new AppError('Paciente não encontrado', 404);

    // Busca meta nutricional
    const meta = await prisma.metaNutricional.findFirst({
      where: { id: data.metaId, pacienteId: data.pacienteId },
    });
    if (!meta) throw new AppError('Meta nutricional não encontrada', 404);

    const preferidos = (data.alimentos || []).filter((a) => a.tipo === 'PREFERIDO');
    const tacoIds = preferidos.map((a) => a.tacoId).filter((id): id is string => !!id);
    const tacoData = tacoIds.length > 0
      ? await prisma.alimentoTaco.findMany({ where: { id: { in: tacoIds } } })
      : [];
    const tacoPorId = new Map(tacoData.map((t) => [t.id, t]));

    const alimentosPreferidos = preferidos.map((a) => {
      const taco = a.tacoId ? tacoPorId.get(a.tacoId) : undefined;
      return taco
        ? {
            nome: a.nome,
            kcal: taco.kcal,
            carboidratos: taco.carboidratos,
            proteinas: taco.proteinas,
            gorduras: taco.gorduras,
            fibra: taco.fibra,
          }
        : { nome: a.nome };
    });

    const alimentosRestritos = (data.alimentos || [])
      .filter((a) => a.tipo === 'RESTRITO')
      .map((a) => a.nome);

    // Chama o Claude
    const { plano, promptEnviado } = await claudeService.gerarPlanoDieta({
      paciente: {
        nome: paciente.nome,
        idade: paciente.idade,
        sexo: paciente.sexo,
        altura: paciente.altura,
        peso: paciente.peso,
        nivelAtividade: paciente.nivelAtividade,
        objetivo: paciente.objetivo,
        condicoesMedicas: paciente.condicoesMedicas,
      },
      meta: {
        caloriasTotal: meta.caloriasTotal,
        carbPct: meta.carbPct,
        protPct: meta.protPct,
        gordPct: meta.gordPct,
      },
      alimentosPreferidos,
      alimentosRestritos,
      preferencias: data.preferencias,
      restricoes: data.restricoes,
    });

    // Salva no banco
    const planoSalvo = await prisma.planoAlimentar.create({
      data: {
        pacienteId: data.pacienteId,
        metaId: data.metaId,
        status: 'GERADO',
        preferencias: data.preferencias,
        restricoes: data.restricoes,
        promptEnviado,
        respostaIA: plano as object,
        caloriasTotal: plano.caloriasTotal,
        alimentos: {
          create: (data.alimentos || []).map((a) => ({
            nome: a.nome,
            categoria: a.categoria,
            tipo: a.tipo,
            tacoId: a.tacoId,
          })),
        },
      },
      include: { alimentos: true },
    });

    return { planoId: planoSalvo.id, plano };
  }

  async buscarPorId(id: string, nutricionistaId: string) {
    const plano = await prisma.planoAlimentar.findFirst({
      where: {
        id,
        paciente: { nutricionistaId },
      },
      include: { alimentos: true, paciente: true, meta: true },
    });
    if (!plano) throw new AppError('Plano não encontrado', 404);
    return plano;
  }

  async listarPorPaciente(pacienteId: string, nutricionistaId: string) {
    const paciente = await prisma.paciente.findFirst({
      where: { id: pacienteId, nutricionistaId },
    });
    if (!paciente) throw new AppError('Paciente não encontrado', 404);

    return prisma.planoAlimentar.findMany({
      where: { pacienteId },
      orderBy: { criadoEm: 'desc' },
      select: {
        id: true, caloriasTotal: true, status: true, criadoEm: true,
      },
    });
  }
}
