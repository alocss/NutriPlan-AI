import prisma from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';
import { PacienteDto } from '../validators/paciente.validator';

export class PacienteService {
  async criar(data: PacienteDto, nutricionistaId: string) {
    return prisma.paciente.create({
      data: { ...data, nutricionistaId },
    });
  }

  async listar(nutricionistaId: string) {
    return prisma.paciente.findMany({
      where: { nutricionistaId, ativo: true },
      orderBy: { criadoEm: 'desc' },
      select: {
        id: true, nome: true, idade: true, sexo: true,
        objetivo: true, criadoEm: true,
      },
    });
  }

  async buscarPorId(id: string, nutricionistaId: string) {
    const paciente = await prisma.paciente.findFirst({
      where: { id, nutricionistaId, ativo: true },
      include: { metas: { orderBy: { criadoEm: 'desc' }, take: 1 } },
    });
    if (!paciente) throw new AppError('Paciente não encontrado', 404);
    return paciente;
  }

  async atualizar(id: string, data: Partial<PacienteDto>, nutricionistaId: string) {
    await this.buscarPorId(id, nutricionistaId);
    return prisma.paciente.update({ where: { id }, data });
  }

  async desativar(id: string, nutricionistaId: string) {
    await this.buscarPorId(id, nutricionistaId);
    return prisma.paciente.update({ where: { id }, data: { ativo: false } });
  }

  // Exporta todos os dados do paciente (direito de portabilidade — LGPD art. 18, V)
  async exportarDados(id: string, nutricionistaId: string) {
    const paciente = await prisma.paciente.findFirst({
      where: { id, nutricionistaId },
      include: {
        metas: true,
        planos: { include: { alimentos: true } },
      },
    });
    if (!paciente) throw new AppError('Paciente não encontrado', 404);
    return paciente;
  }

  // Apaga o paciente e todos os dados vinculados a ele (direito de eliminação — LGPD art. 18, VI)
  async excluirDefinitivamente(id: string, nutricionistaId: string) {
    const paciente = await prisma.paciente.findFirst({ where: { id, nutricionistaId } });
    if (!paciente) throw new AppError('Paciente não encontrado', 404);
    await prisma.paciente.delete({ where: { id } });
  }

  // Calcula IMC e GET para retornar ao front
  calcularIndicadores(altura: number, peso: number, idade: number, sexo: string, nivelAtividade: string) {
    const imc = peso / Math.pow(altura / 100, 2);
    let tmb = sexo === 'M'
      ? 88.36 + 13.4 * peso + 4.8 * altura - 5.7 * idade
      : 447.6 + 9.2 * peso + 3.1 * altura - 4.3 * idade;

    const fatores: Record<string, number> = {
      SEDENTARIO: 1.2, LEVE: 1.375, MODERADO: 1.55, ATIVO: 1.725, MUITO_ATIVO: 1.9,
    };
    const get = tmb * (fatores[nivelAtividade] || 1.2);

    return { imc: +imc.toFixed(1), tmb: Math.round(tmb), get: Math.round(get) };
  }
}
