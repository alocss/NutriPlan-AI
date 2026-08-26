import { Request, Response } from 'express';
import { PacienteService } from '../services/paciente.service';
import { pacienteSchema } from '../validators/paciente.validator';

const pacienteService = new PacienteService();

export const pacienteController = {
  async criar(req: Request, res: Response) {
    const data = pacienteSchema.parse(req.body);
    const nutricionistaId = req.nutricionista!.id;
    const paciente = await pacienteService.criar(data, nutricionistaId);

    const indicadores = pacienteService.calcularIndicadores(
      paciente.altura, paciente.peso, paciente.idade,
      paciente.sexo, paciente.nivelAtividade,
    );

    res.status(201).json({ paciente, indicadores });
  },

  async listar(req: Request, res: Response) {
    const nutricionistaId = req.nutricionista!.id;
    const pacientes = await pacienteService.listar(nutricionistaId);
    res.json(pacientes);
  },

  async buscar(req: Request, res: Response) {
    const { id } = req.params;
    const nutricionistaId = req.nutricionista!.id;
    const paciente = await pacienteService.buscarPorId(id, nutricionistaId);

    const indicadores = pacienteService.calcularIndicadores(
      paciente.altura, paciente.peso, paciente.idade,
      paciente.sexo, paciente.nivelAtividade,
    );

    res.json({ paciente, indicadores });
  },

  async atualizar(req: Request, res: Response) {
    const { id } = req.params;
    const data = pacienteSchema.partial().parse(req.body);
    const nutricionistaId = req.nutricionista!.id;
    const paciente = await pacienteService.atualizar(id, data, nutricionistaId);
    res.json(paciente);
  },

  async desativar(req: Request, res: Response) {
    const { id } = req.params;
    const nutricionistaId = req.nutricionista!.id;
    await pacienteService.desativar(id, nutricionistaId);
    res.json({ mensagem: 'Paciente desativado com sucesso' });
  },

  async exportar(req: Request, res: Response) {
    const { id } = req.params;
    const nutricionistaId = req.nutricionista!.id;
    const dados = await pacienteService.exportarDados(id, nutricionistaId);
    res.setHeader('Content-Disposition', `attachment; filename="paciente-${id}.json"`);
    res.json(dados);
  },

  async excluir(req: Request, res: Response) {
    const { id } = req.params;
    const nutricionistaId = req.nutricionista!.id;
    await pacienteService.excluirDefinitivamente(id, nutricionistaId);
    res.json({ mensagem: 'Paciente e todos os dados vinculados foram excluídos permanentemente' });
  },
};
